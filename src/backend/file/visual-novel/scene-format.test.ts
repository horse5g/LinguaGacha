import { NtExecutable, NtExecutableResource, Resource } from "resedit";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { deflateSync } from "node:zlib";
import { beforeAll, expect, inject, it } from "vitest";
import { FileFormatService } from "../file-format-service";
import { GameDirectoryOperations } from "../shared/game/game-directory-operations";
import { kif_cipher } from "./kif-cipher";
import { configure_scene_tools, scene_tool, siglus_command } from "./scene-tools";

const service = new FileFormatService(new GameDirectoryOperations(), { target_language: "EN" });
beforeAll(() => configure_scene_tools(inject("appResources").binDirectory));

function words(...values: number[]) {
  const result = Buffer.alloc(values.length * 4);
  values.forEach((value, i) => result.writeUInt32LE(value, i * 4));
  return result;
}
function cat_scene() {
  const records = ["\x01!Aoi\0", "\x01 Hello\0", "\x0101 label Left\0"].map((s) => Buffer.from(s));
  const addresses = words(0, records[0]!.length, records[0]!.length + records[1]!.length);
  const strings = Buffer.concat(records);
  const raw = Buffer.concat([
    words(addresses.length + strings.length, 0, 0, addresses.length),
    addresses,
    strings,
  ]);
  const compressed = deflateSync(raw);
  return Buffer.concat([Buffer.from("CatScene"), words(compressed.length, raw.length), compressed]);
}
function artemis_binary() {
  const string = (s: string) => Buffer.concat([words(s.length), Buffer.from(s), Buffer.alloc(1)]);
  const command = (name: string, attributes: Record<string, string>) =>
    Buffer.concat([
      words(0),
      string(name),
      words(1, Object.keys(attributes).length),
      ...Object.entries(attributes).flatMap(([k, v]) => [string(k), string(v)]),
    ]);
  const commands = [
    command("print", { data: "Hello" }),
    command("hcls", { "0": "1" }),
    command("sel_text", { text: "Left" }),
  ];
  return Buffer.concat([Buffer.from("ASB\0\0"), words(commands.length), ...commands]);
}

it.each([
  ["chapter.cst", cat_scene(), "CATSYSTEM2"],
  [
    "chapter.ast",
    Buffer.from('ast={label={top={block="b"}},b={text={ja={{"Hello"}}},select={ja={"Left"}}}}'),
    "ARTEMIS",
  ],
  ["chapter.asb", artemis_binary(), "ARTEMIS"],
  ["chapter.artemis.txt", Buffer.from("*start\r\nHello\r\nLeft\r\n"), "ARTEMIS"],
] as const)("discovers, translates and reopens %s", async (name, bytes, type) => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "lg-scene-test-"));
  const file = path.join(temp.path, name);
  fs.writeFileSync(file, bytes);
  const [entry] = await service.collect_source_file_entries([file]);
  expect(entry?.file_path).toBe(name);
  const original = await service.prepare_source(entry!);
  const parsed = await service.parse_asset(name, original.content);
  expect(parsed.file_type).toBe(type);
  expect(parsed.items.map((i) => i.src)).toEqual(["Hello", "Left"]);
  const paths = { translated_path: path.join(temp.path, "out"), bilingual_path: temp.path };
  const context = {
    paths,
    source_files: [{ path: name, file_type: type }],
    asset_reader: () => Buffer.from(original.content),
  };
  await service.write_items([], context);
  expect(fs.readFileSync(path.join(paths.translated_path, name))).toEqual(bytes);
  const first = parsed.items[0]!;
  await service.write_items(
    [
      {
        ...first,
        status: "PROCESSED",
        dst: "Welcome home!",
        name_dst: first.name_src ? "Blue" : null,
      },
    ],
    context,
  );
  const reopened = await service.parse_asset(
    name,
    fs.readFileSync(path.join(paths.translated_path, name)),
  );
  expect(reopened.items.map((i) => i.src)).toEqual(["Welcome home!", "Left"]);
  if (type === "CATSYSTEM2") expect(reopened.items[0]!.name_src).toBe("Blue");
  expect(fs.readFileSync(file)).toEqual(bytes);
});

it("translates a compiled multi-scene Siglus package, preserving unrelated bytecode", async () => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "lg-siglus-test-"));
  const scripts = path.join(temp.path, "src");
  fs.mkdirSync(scripts);
  fs.writeFileSync(
    path.join(scripts, "opening.ss"),
    '\uFEFF#z0\nset_namae("Aoi")\n"Hello"\nsel("Left", "Right")\n',
  );
  fs.writeFileSync(path.join(scripts, "ending.ss"), '\uFEFF#z0\n"Goodbye"\n');
  const name = "Scene.pck";
  const file = path.join(temp.path, name);
  const codec = siglus_command();
  execFileSync(codec.executable, [...codec.args, "-c", "--no-os", scripts, file], {
    cwd: temp.path,
  });
  const [entry] = await service.collect_source_file_entries([file]);
  expect(entry?.file_path).toBe(name);
  expect(
    (await service.collect_source_file_entries([temp.path])).some(
      (e) => path.basename(e.file_path) === name,
    ),
  ).toBe(true);
  const original = await service.prepare_source(entry!);
  const parsed = await service.parse_asset(name, original.content);
  expect(parsed.file_type).toBe("SIGLUS");
  expect(parsed.items.map((i) => i.src)).toEqual(
    expect.arrayContaining(["Aoi", "Hello", "Goodbye", "Left", "Right"]),
  );
  const translated = 'Longer, "quoted" dialogue.\nA backslash \\ and a tab\t.';
  const first = parsed.items.find((i) => i.src === "Hello")!;
  const paths = { translated_path: path.join(temp.path, "out"), bilingual_path: temp.path };
  const choice = parsed.items.find((i) => i.src === "Left")!;
  await service.write_items(
    [
      { ...first, status: "PROCESSED", dst: translated },
      { ...choice, status: "PROCESSED", dst: "Take the left path" },
    ],
    {
      paths,
      source_files: [{ path: name, file_type: "SIGLUS" }],
      asset_reader: () => Buffer.from(original.content),
    },
  );
  const output = path.join(paths.translated_path, name);
  const reopened = await service.parse_asset(name, fs.readFileSync(output));
  expect(reopened.items.map((i) => i.src)).toEqual(
    parsed.items.map((i) =>
      i.src === "Hello" ? translated : i.src === "Left" ? "Take the left path" : i.src,
    ),
  );
  const diff = execFileSync(codec.executable, [...codec.args, "-a", "--payload", file, output], {
    encoding: "utf8",
    cwd: temp.path,
  });
  expect(diff).toContain("text_only");
});

it("retains an empty scene and reports malformed scene assets", async () => {
  const empty = Buffer.from('ast={label={top={block="b"}},b={}}');
  expect((await service.parse_asset("empty.ast", empty)).items).toEqual([]);
  await expect(service.parse_asset("broken.cst", Buffer.from("broken"))).rejects.toThrow();
  await expect(service.parse_asset("Scene.pck", Buffer.alloc(92))).rejects.toThrow(
    "Invalid Siglus",
  );
  expect((await service.parse_asset("ordinary.txt", Buffer.from("Hello"))).file_type).toBe("TXT");
});

type ArchiveVariant = "KIF32" | "KIF64" | "encrypted KIF" | "pf2" | "pf6" | "pf8";
function make_archive(
  variant: ArchiveVariant,
  file: string,
  members: Map<string, Buffer>,
  work: string,
) {
  if (variant.startsWith("pf")) {
    const input = fs.mkdtempSync(path.join(work, "input-"));
    for (const [name, data] of members) {
      fs.mkdirSync(path.dirname(path.join(input, name)), { recursive: true });
      fs.writeFileSync(path.join(input, name), data);
    }
    execFileSync(scene_tool("msg_tool"), [
      "pack",
      "--recursive",
      "-t",
      variant === "pf2" ? "artemis-pf2" : "artemis-arc",
      ...(variant === "pf6" ? ["--artemis-arc-disable-xor"] : []),
      input,
      file,
    ]);
    return;
  }
  const encrypted = variant === "encrypted KIF";
  const width = variant === "KIF32" ? 32 : 64;
  const count = members.size + Number(encrypted);
  const header = Buffer.alloc(8 + count * (width + 8));
  header.write("KIF\0");
  header.writeUInt32LE(count, 4);
  const cipher = kif_cipher(0x12345678);
  if (encrypted) {
    header.write("__key__.dat", 8);
    header.writeUInt32LE(0x12345678, 76);
  }
  const parts = [header] as Buffer[];
  let offset = header.length,
    i = Number(encrypted);
  for (const [name, data] of members) {
    const at = 8 + i * (width + 8);
    header.write(name, at, width, "ascii");
    let pair = words(offset, data.length);
    if (encrypted) {
      pair = Buffer.from(cipher(pair, true));
      pair.writeUInt32LE((pair.readUInt32LE() - i) >>> 0);
    }
    pair.copy(header, at + width);
    parts.push(encrypted ? cipher(data, true) : data);
    offset += data.length;
    i++;
  }
  fs.writeFileSync(file, Buffer.concat(parts));
}

it.each<ArchiveVariant>(["KIF32", "KIF64", "encrypted KIF", "pf2", "pf6", "pf8"])(
  "%s folder produces a loadable replacement archive only for translated scenes",
  async (variant) => {
    using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "lg-archive-"));
    const root = path.join(temp.path, "My Game");
    const archives = path.join(root, "Data");
    fs.mkdirSync(archives, { recursive: true });
    const cat = !variant.startsWith("pf");
    const extension = cat ? ".int" : variant === "pf8" ? ".pfs.001" : ".pfs";
    const named =
      variant === "encrypted KIF"
        ? ["001", "002", "003"]
        : cat
          ? ["chapter1.cst", "chapter2.cst", "audio.dat"]
          : ["scripts/a.asb", "scripts/b.asb", "audio.bin"];
    const scene = cat ? cat_scene() : artemis_binary();
    const audio = Buffer.from([0, 21, 0, 3, 4, 0, 0, 7, 8, 9, 0, 0]);
    const archive = path.join(archives, "scene" + extension);
    make_archive(
      variant,
      archive,
      new Map([
        [named[0]!, scene],
        [named[1]!, scene],
        [named[2]!, audio],
      ]),
      temp.path,
    );
    make_archive(
      variant,
      path.join(archives, "audio" + extension),
      new Map([[named[2]!, audio]]),
      temp.path,
    );
    fs.writeFileSync(path.join(root, "Game.exe"), Buffer.alloc(8));
    fs.writeFileSync(path.join(root, "settings.txt"), "game settings");
    const entries = await service.collect_source_file_entries([root]);
    expect(entries.map((e) => e.source_path)).toEqual([archive]);
    const entry = entries[0]!;
    const original = await service.prepare_source(entry);
    const parsed = await service.parse_asset(entry.file_path, original.content);
    const hello = parsed.items.filter((item) => item.src === "Hello");
    expect(hello.length).toBe(2);
    expect(hello[0]!.tag).not.toBe(hello[1]!.tag);
    const out = path.join(temp.path, "out");
    const target = path.join(out, entry.file_path);
    const context = {
      paths: { translated_path: out, bilingual_path: out },
      source_files: [{ path: entry.file_path, file_type: parsed.file_type }],
      asset_reader: () => Buffer.from(original.content),
    };
    await service.write_items(parsed.items, context);
    expect(fs.existsSync(target)).toBe(false);
    const changed = {
      ...hello[1]!,
      status: "PROCESSED" as const,
      dst: "Welcome to the second chapter!",
    };
    await service.write_items([changed], context);
    const rebuilt = fs.readFileSync(target);
    const reopened = await service.parse_asset(entry.file_path, rebuilt);
    expect(reopened.items.map((item) => item.src)).toEqual(
      parsed.items.map((item) => (item.row === changed.row ? changed.dst : item.src)),
    );
    expect(fs.readFileSync(archive)).toEqual(Buffer.from(original.content));
    const unpacked = path.join(temp.path, "verified");
    execFileSync(scene_tool("msg_tool"), [
      "unpack",
      "-t",
      cat ? "cat-system-int" : variant === "pf2" ? "artemis-pf2" : "artemis-arc",
      ...(variant === "encrypted KIF" ? ["--cat-system-int-encrypt-password", "fixture"] : []),
      target,
      unpacked,
    ]);
    expect(fs.readFileSync(path.join(unpacked, named[2]!))).toEqual(audio);
    const unchanged = parsed.items.find(
      (item) => item.src === "Hello" && item.tag !== changed.tag,
    )!;
    const firstName = variant === "encrypted KIF" ? "001" : unchanged.tag;
    expect(fs.readFileSync(path.join(unpacked, firstName))).toEqual(scene);
    const updatedName = variant === "encrypted KIF" ? "002" : changed.tag;
    const independent = await service.parse_asset(
      cat ? "check.cst" : "check.asb",
      fs.readFileSync(path.join(unpacked, updatedName)),
    );
    expect(independent.items.map((item) => item.src)).toEqual([changed.dst, "Left"]);
  },
);

it.each(["embedded profile and key", "engine version and adjacent key"] as const)(
  "detects %s and patches a relocated Siglus project",
  async (mode) => {
    using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "lg-siglus-folder-"));
    const game = path.join(temp.path, "Game");
    const data = path.join(game, "assets", "data");
    const scripts = path.join(temp.path, "scripts");
    fs.mkdirSync(data, { recursive: true });
    fs.mkdirSync(scripts);
    const key = Buffer.from("00112233445566778899aabbccddeeff", "hex");
    fs.writeFileSync(path.join(scripts, "key.txt"), key);
    fs.writeFileSync(
      path.join(scripts, "start.ss"),
      '\uFEFF#z0\nset_namae("Aya")\n"Hello"\nsel("Go", "Stay")\n',
    );
    const embedded = mode === "embedded profile and key";
    const profile = embedded ? 3 : 1;
    const codec = siglus_command();
    const pack = path.join(data, "Scene.pck");
    execFileSync(
      codec.executable,
      [
        ...codec.args,
        "--const-profile",
        String(profile),
        "-c",
        ...(embedded ? [] : ["--no-os"]),
        scripts,
        pack,
      ],
      { cwd: temp.path },
    );
    if (!embedded) {
      const exe = NtExecutable.createEmpty(true, false);
      const resources = NtExecutableResource.from(exe);
      const version = Resource.VersionInfo.createEmpty();
      version.setFileVersion(1, 1, 140, 4);
      version.outputToResourceEntries(resources.entries);
      resources.outputResource(exe);
      fs.writeFileSync(path.join(game, "SiglusEngine.exe"), Buffer.from(exe.generate()));
      fs.writeFileSync(path.join(data, "key.txt"), Buffer.alloc(16, 42));
      fs.writeFileSync(path.join(game, "key.txt"), key);
    }
    fs.writeFileSync(path.join(game, "Gameexe.dat"), "marker");
    fs.writeFileSync(path.join(data, "Graphics.pck"), "other assets");
    fs.writeFileSync(path.join(game, "settings.txt"), "game settings");
    const [entry, ...others] = await service.collect_source_file_entries([game]);
    expect(others).toEqual([]);
    expect(entry?.file_path).toBe(path.join("Game", "assets", "data", "Scene.pck"));
    const [confirmed] = await service.discover_import_sources([entry!]);
    if (!embedded) {
      fs.unlinkSync(path.join(game, "key.txt"));
      await expect(service.prepare_source(confirmed!)).rejects.toThrow(
        "No matching Siglus scene key",
      );
      fs.writeFileSync(path.join(game, "key.txt"), key);
    }
    const prepared = await service.prepare_source(confirmed!);
    const name = entry!.file_path;
    fs.renameSync(game, path.join(temp.path, "relocated"));
    const parsed = await service.parse_asset(name, prepared.content);
    expect(parsed.items.map((i) => i.src)).toEqual(
      expect.arrayContaining(["Aya", "Hello", "Go", "Stay"]),
    );
    const choice = parsed.items.find((i) => i.src === "Go")!;
    expect(choice.extra_field).toMatchObject({
      profile,
      profile_source: embedded ? "embedded-source comparison" : "engine version",
    });
    const out = path.join(temp.path, "out");
    const context = {
      paths: { translated_path: out, bilingual_path: out },
      source_files: [{ path: name, file_type: "SIGLUS" }],
      asset_reader: () => Buffer.from(prepared.content),
    };
    await service.write_items(parsed.items, context);
    const target = path.join(out, name);
    expect(fs.existsSync(target)).toBe(false);
    await service.write_items([{ ...choice, dst: "Go outside", status: "PROCESSED" }], context);
    const original = path.join(temp.path, "relocated", "assets", "data", "Scene.pck");
    const comparison = execFileSync(
      codec.executable,
      [
        ...codec.args,
        "--const-profile",
        String(profile),
        "-a",
        "--payload",
        original,
        target,
        "--angou",
        path.join(scripts, "key.txt"),
      ],
      { encoding: "utf8", cwd: temp.path },
    );
    expect(comparison).toContain("text_only");
    expect(fs.readdirSync(path.dirname(target))).toEqual(["Scene.pck"]);
  },
);
