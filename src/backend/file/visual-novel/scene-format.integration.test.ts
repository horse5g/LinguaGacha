import { NtExecutable, NtExecutableResource, Resource } from "resedit";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { deflateSync, inflateSync } from "node:zlib";
import { beforeAll, expect, inject, it, vi } from "vitest";
import { FileFormatService } from "../file-format-service";
import { GameDirectoryOperations } from "../shared/game/game-directory-operations";
import { inspect_game } from "./inspect";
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
  [
    "chapter.ks",
    Buffer.from("\uFEFF*start\r\nHello[p]\r\n@wait time=1\r\nLeft[l]", "utf16le"),
    "KIRIKIRI",
  ],
  [
    "chapter.ws2",
    Buffer.concat([ws2("Hello"), Buffer.alloc(1), ws2("Left"), Buffer.alloc(1)]),
    "ADVHD",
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
    await service.write_items(parsed.items, context);
    expect(fs.existsSync(target)).toBe(false);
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
    await service.write_items(parsed.items, context);
    expect(fs.existsSync(target)).toBe(false);
  },
);

it("preserves CP932 and excludes KAG code when replacing dialogue", async () => {
  const source = Buffer.concat([
    Buffer.from("[macro name=fn]skip[endmacro]\r\n@iscript\r\ncode\r\n@endscript\r\n"),
    Buffer.from([0x82, 0xa0]),
    Buffer.from("[p]"),
  ]);
  const parsed = await service.parse_asset("dialogue.ks", source);
  expect(parsed.items.map((i) => i.src)).toEqual(["\u3042"]);
  const item = { ...parsed.items[0]!, status: "PROCESSED" as const, dst: "Hello" };
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "lg-kag-"));
  const context = {
    paths: { translated_path: temp.path, bilingual_path: temp.path },
    source_files: [{ path: "dialogue.ks", file_type: "KIRIKIRI" }],
    asset_reader: () => source,
  };
  await expect(
    service.write_items([{ ...item, dst: "[jump target=*other]" }], context),
  ).rejects.toThrow("KAG command");
  await service.write_items([item], context);
  expect(fs.readFileSync(path.join(temp.path, "dialogue.ks"))).toEqual(
    Buffer.concat([source.subarray(0, -5), Buffer.from("Hello[p]")]),
  );
});

const kagScript =
  "*start\r\n;comment\r\n[iscript]\r\nvar code = 5;\r\n[endscript]\r\nHello[p]\r\n@wait time=100\r\n[link target=*branch]Left[endlink]\r\n";
function ws2(message: string) {
  const plain = Buffer.from("\x15%LCAya\0\x14\0\0\0\0\0" + message + "%K%P\0", "ascii");
  return plain.map((byte) => (byte << 2) | (byte >>> 6));
}
it.each(["data.xp3", "z.xp3", "Rio.arc"])(
  "patches %s from a game folder and preserves assets",
  async (archive) => {
    using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vn-patch-"));
    const root = path.join(temp.path, "Game");
    fs.mkdirSync(root);
    const xp3 = archive.endsWith(".xp3");
    const source = path.join(root, archive);
    const asset = Buffer.from([0, 5, 0, 255]);
    if (xp3) {
      const input = path.join(temp.path, "input");
      fs.mkdirSync(input);
      fs.writeFileSync(path.join(input, "start.ks"), kagScript);
      fs.writeFileSync(path.join(input, "image.bin"), asset);
      execFileSync(scene_tool("msg_tool"), ["pack", "-t", "kirikiri-xp3", input, source]);
      if (archive === "z.xp3") {
        const bytes = fs.readFileSync(source);
        const link = Buffer.alloc(17);
        link[0] = 0x80;
        link.writeBigUInt64LE(bytes.readBigUInt64LE(11), 9);
        bytes.writeBigUInt64LE(BigInt(bytes.length), 11);
        fs.writeFileSync(source, Buffer.concat([bytes, link]));
      }
    } else {
      const scene = ws2("Hello");
      const index = Buffer.concat([
        words(scene.length, 0),
        Buffer.from("start.ws2\0", "utf16le"),
        words(asset.length, scene.length),
        Buffer.from("image.bin\0", "utf16le"),
      ]);
      fs.writeFileSync(source, Buffer.concat([words(2, index.length), index, scene, asset]));
    }
    fs.writeFileSync(path.join(root, "other.arc"), "unrelated archive");
    fs.writeFileSync(path.join(root, "Game.exe"), "");
    fs.writeFileSync(path.join(root, "config.txt"), "ignored");
    const before = fs.readFileSync(source);
    const entries = await service.collect_source_file_entries([root]);
    expect(entries.map((e) => e.source_path)).toEqual([source]);
    const entry = entries[0]!;
    const prepared = await service.prepare_source(entry);
    const result = await service.parse_asset(entry.file_path, prepared.content);
    expect(result.items.map((i) => i.src)).toEqual(xp3 ? ["Hello", "Left"] : ["Hello"]);
    if (xp3)
      expect(result.items[1]!.extra_field).toMatchObject({
        label: "*start",
        target: "*branch",
        line: 1,
      });
    if (!xp3) expect(result.items[0]!.name_src).toBe("Aya");
    const out = path.join(temp.path, "out");
    const context = {
      paths: { translated_path: out, bilingual_path: out },
      source_files: [{ path: entry.file_path, file_type: result.file_type }],
      asset_reader: () => Buffer.from(prepared.content),
    };
    const target = path.join(out, entry.file_path);
    await service.write_items(result.items, context);
    expect(fs.existsSync(target)).toBe(false);
    const dst = "Welcome home!";
    await service.write_items([{ ...result.items[0]!, status: "PROCESSED", dst }], context);
    const patch = fs.readFileSync(target);
    const reopened = await service.parse_asset(entry.file_path, patch);
    expect(reopened.items.map((i) => i.src)).toEqual(xp3 ? [dst, "Left"] : [dst]);
    expect(fs.readFileSync(source)).toEqual(before);
    if (xp3) {
      const unpacked = path.join(temp.path, "unpacked");
      execFileSync(scene_tool("msg_tool"), ["unpack", "-t", "kirikiri-xp3", target, unpacked]);
      expect(fs.readFileSync(path.join(unpacked, "start.ks"), "utf8")).toBe(
        kagScript.replace("Hello", dst),
      );
      expect(fs.readFileSync(path.join(unpacked, "image.bin"))).toEqual(asset);
    } else {
      const base = 8 + patch.readUInt32LE(4);
      expect(patch.subarray(base, base + patch.readUInt32LE(8))).toEqual(ws2(dst));
      expect(patch.subarray(base + patch.readUInt32LE(40))).toEqual(asset);
    }
    await service.write_items(result.items, context);
    expect(fs.existsSync(target)).toBe(false);
    await service.write_items([{ ...result.items[0]!, status: "PROCESSED", dst }], context);
    fs.writeFileSync(target, "external change");
    await service.write_items(result.items, context);
    expect(fs.readFileSync(target, "utf8")).toBe("external change");
  },
);

// Independent UTF-16 test vectors. The compressed stream can vary across zlib versions.
it.each([
  [
    0,
    "fefe00fffe2b2a727275746060737275740d000a00494864646d6c6d6c6e6e5a5a71705c5c0d000a00",
    "fefe00fffe2b2a727275746060737275740d000a00565664646d6c62626e6e6c6c6464212069686e6e6c6c646420205a5a71705c5c0d000a00",
  ],
  [
    1,
    "fefe01fffe1500b300b8009200b100b8000e00050084009a009c009c009f00a700b000ae000e000500",
    "fefe01fffe1500b300b8009200b100b8000e000500ab009a009c0093009f009e009a00100094009f009e009a001200a700b000ae000e000500",
  ],
  [
    2,
    "fefe02fffe29000000000000002400000000000000789cd36228662861486428622861e065e062f0604865c861c861c8678866286088058b0100719e05a3",
    "fefe02fffe33000000000000003400000000000000789cd36228662861486428622861e065e06208674865c8614866c867c86548655060c880b21419a2190a1862c16a00ee060865",
  ],
] as const)("round-trips KAG TextStream mode %i", async (mode, input, expected) => {
  const source = Buffer.from(input, "hex");
  const parsed = await service.parse_asset("start.ks", source);
  expect(parsed.items.map((i) => i.src)).toEqual(["Hello"]);
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "kag-mode-"));
  const context = {
    paths: { translated_path: temp.path, bilingual_path: temp.path },
    source_files: [{ path: "start.ks", file_type: "KIRIKIRI" }],
    asset_reader: () => source,
  };
  await service.write_items(
    [{ ...parsed.items[0]!, status: "PROCESSED", dst: "Welcome home!" }],
    context,
  );
  const patch = fs.readFileSync(path.join(temp.path, "start.ks"));
  if (mode === 2) {
    expect(patch.readBigUInt64LE(5)).toBe(BigInt(patch.length - 21));
    expect(inflateSync(patch.subarray(21))).toEqual(
      inflateSync(Buffer.from(expected, "hex").subarray(21)),
    );
  } else expect(patch).toEqual(Buffer.from(expected, "hex"));
  expect((await service.parse_asset("start.ks", patch)).items[0]!.src).toBe("Welcome home!");
});

it.each([
  [
    "hash",
    "6868976968839625962e96049627962e969896939612960c960a960a96099631962696389698969396",
    1160318102,
    "87877886876c79ca79c179eb79c879c17977797c79d279e379e579ea79e679e779e3796979ed79e679e779e3796b79de79c979d77977797c79",
    994316409,
  ],
  [
    "xor:a5",
    "5b5ba45a5bb0a516a51da537a514a51da5aba5a0a521a53fa539a539a53aa502a515a50ba5aba5a0a5",
    1160318102,
    "5b5ba45a5bb0a516a51da537a514a51da5aba5a0a50ea53fa539a536a53aa53ba53fa5b5a531a53aa53ba53fa5b7a502a515a50ba5aba5a0a5",
    994316409,
  ],
  [
    "fate",
    "c8c837c9c8233685368e36a43687368e3638363236b236ac36aa36aa36a93691368636983638363336",
    1841893363,
    "c8c837c9c8233685368e36a43687368e36383632369d36ac36aa36a536a936a836ac362636a236a936a836ac36243691368636983638363336",
    2817791430,
  ],
] as const)(
  "writes protected XP3 %s with a new checksum and nested SimpleCrypt",
  async (profile, input, hash, expected, newHash) => {
    const source = protected_archive([{ input, hash }]);
    vi.stubEnv("LG_XP3_CIPHER", undefined);
    await expect(service.parse_asset("data.xp3", source)).rejects.toThrow("LG_XP3_CIPHER");
    vi.stubEnv("LG_XP3_CIPHER", "xor:01");
    await expect(service.parse_asset("data.xp3", source)).rejects.toThrow("filter mismatch");
    vi.stubEnv("LG_XP3_CIPHER", undefined);
    using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "xp3-filter-"));
    const game = path.join(temp.path, "Game");
    const dir = path.join(game, "assets");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "data.xp3"), source);
    const [entry] = await service.collect_source_file_entries([game]);
    const [confirmed] = await service.discover_import_sources([entry!]);
    if (profile === "hash") {
      // With only one script the hash-derived and fixed keys are indistinguishable.
      await expect(service.prepare_source(confirmed!)).rejects.toThrow("Ambiguous XP3");
      const archivePath = path.join(dir, "data.xp3");
      fs.writeFileSync(
        archivePath,
        protected_archive([
          { input, hash },
          { input: expected, hash: newHash },
        ]),
      );
      const inferred = await service.prepare_source(confirmed!);
      expect(
        (await service.parse_asset("data.xp3", inferred.content)).items.map((row) => row.src),
      ).toEqual(["Hello", "Welcome home!"]);
      fs.writeFileSync(archivePath, source);
      fs.writeFileSync(path.join(game, "KaGaChi.ExE"), "fixture");
    }
    if (profile === "xor:a5") {
      fs.writeFileSync(path.join(game, "hitomi.exe"), "fixture");
      await expect(service.prepare_source(confirmed!)).rejects.toThrow("filter mismatch");
      const archivePath = path.join(dir, "data.xp3");
      const matching = Buffer.from(input, "hex").map((byte) => byte ^ 0xa5 ^ 0x3c);
      fs.writeFileSync(
        archivePath,
        protected_archive([{ input: Buffer.from(matching).toString("hex"), hash }]),
      );
      const fixed = await service.prepare_source(confirmed!);
      expect((await service.parse_asset("data.xp3", fixed.content)).items[0]!.src).toBe("Hello");
      fs.writeFileSync(archivePath, source);
      vi.stubEnv("LG_XP3_CIPHER", profile);
      const explicit = await service.prepare_source(confirmed!);
      vi.stubEnv("LG_XP3_CIPHER", undefined);
      expect((await service.parse_asset("data.xp3", explicit.content)).items[0]!.src).toBe("Hello");
      fs.renameSync(path.join(game, "hitomi.exe"), path.join(game, "renamed.exe"));
    }
    const prepared = await service.prepare_source(confirmed!);
    fs.renameSync(game, path.join(temp.path, "moved"));
    vi.stubEnv("LG_XP3_CIPHER", "xor:01");
    const parsed = await service.parse_asset("data.xp3", prepared.content);
    expect(parsed.items.map((i) => i.src)).toEqual(["Hello"]);
    const context = {
      paths: { translated_path: temp.path, bilingual_path: temp.path },
      source_files: [{ path: "data.xp3", file_type: "KIRIKIRI" }],
      asset_reader: () => Buffer.from(prepared.content),
    };
    await service.write_items(
      [{ ...parsed.items[0]!, status: "PROCESSED", dst: "Welcome home!" }],
      context,
    );
    const patch = fs.readFileSync(path.join(temp.path, "data.xp3"));
    expect(patch.readUInt32LE(patch.length - 4)).toBe(newHash);
    expect(inflateSync(patch.subarray(source.length, patch.readUInt32LE(11)))).toEqual(
      Buffer.from(expected, "hex"),
    );
    vi.stubEnv("LG_XP3_CIPHER", profile);
    expect((await service.parse_asset("data.xp3", patch)).items[0]!.src).toBe("Welcome home!");
  },
);

function protected_archive(entries: { input: string; hash: number }[]) {
  const chunk = (id: string, body: Buffer) =>
    Buffer.concat([Buffer.from(id), words(body.length, 0), body]);
  const payloads: Buffer[] = [];
  let offset = 19;
  const index = Buffer.concat(
    entries.map(({ input, hash }, i) => {
      const data = Buffer.from(input, "hex");
      const packed = deflateSync(data);
      const name = "scene" + i + ".ks";
      const info = chunk(
        "info",
        Buffer.concat([
          words(0x80000000, data.length, 0, packed.length, 0),
          Buffer.from([name.length, 0]),
          Buffer.from(name, "utf16le"),
        ]),
      );
      const seg = chunk("segm", words(1, offset, 0, data.length, 0, packed.length, 0));
      payloads.push(packed);
      offset += packed.length;
      return chunk("File", Buffer.concat([info, seg, chunk("adlr", words(hash))]));
    }),
  );
  return Buffer.concat([
    Buffer.from("5850330d0a200a1a8b6701", "hex"),
    words(offset, 0),
    ...payloads,
    Buffer.from([0]),
    words(index.length, 0),
    index,
  ]);
}

it("keeps inline KAG dialogue and escaped bracket text outside script blocks", async () => {
  const text =
    "[iscript]x=5;[endscript]Hello[p]\r\n[macro name=test]skip[endmacro]Next[p]\r\nA[[B[p]";
  const parsed = await service.parse_asset("test.ks", Buffer.from(text));
  expect(parsed.items.map((i) => i.src)).toEqual(["Hello", "Next", "A", "B"]);
});
it("discovers mixed Siglus and other scene files without settings", async () => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "lg-mixed-"));
  const header = Buffer.alloc(92);
  for (const offset of [0, 52, 60, 68, 76]) header.writeUInt32LE(92, offset);
  for (const [name, body] of Object.entries({
    "Scene.pck": header,
    "game.exe": "",
    "settings.txt": "",
    "other.ks": "Hello",
    "intro.ws2": ws2("Hi"),
    "extra.cst": cat_scene(),
    "text.asb": artemis_binary(),
  }))
    fs.writeFileSync(path.join(temp.path, name), body);
  const files = await service.collect_source_file_entries([temp.path]);
  expect(files.map((f) => path.basename(f.file_path)).sort()).toEqual([
    "Scene.pck",
    "extra.cst",
    "intro.ws2",
    "other.ks",
    "text.asb",
  ]);
});
it.each([
  ["a.cst", cat_scene(), "A\\nB", "CatSystem2"],
  ["a.artemis.txt", Buffer.from("*start\r\nHello\r\n"), "*jump", "Artemis"],
  ["a.artemis.txt", Buffer.from("*start\r\nHello\r\n"), "A\nB", "Artemis"],
] as const)("rejects lossy text in %s before writing", async (file, source, dst, engine) => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "lg-loss-"));
  const parsed = await service.parse_asset(file, source);
  const context = {
    paths: { translated_path: temp.path, bilingual_path: temp.path },
    source_files: [{ path: file, file_type: parsed.file_type }],
    asset_reader: () => source,
  };
  await expect(
    service.write_items([{ ...parsed.items[0]!, status: "PROCESSED", dst }], context),
  ).rejects.toThrow(engine);
  expect(fs.existsSync(path.join(temp.path, file))).toBe(false);
});
it("writes short WS2 lines and preserves adjacent unpadded instructions", async () => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "lg-short-"));
  const source = Buffer.concat([ws2("Hello"), ws2("Left")]);
  const parsed = await service.parse_asset("intro.ws2", source);
  expect(parsed.items.map((i) => i.src)).toEqual(["Hello", "Left"]);
  const context = {
    paths: { translated_path: temp.path, bilingual_path: temp.path },
    source_files: [{ path: "intro.ws2", file_type: parsed.file_type }],
    asset_reader: () => source,
  };
  await service.write_items([{ ...parsed.items[0]!, status: "PROCESSED", dst: "Hi" }], context);
  const output = fs.readFileSync(path.join(temp.path, "intro.ws2"));
  expect(output).toEqual(Buffer.concat([ws2("Hi"), ws2("Left")]));
  expect((await service.parse_asset("short.ws2", Buffer.from(ws2("Hi")))).items[0]!.src).toBe("Hi");
});

it.each(["adler-le", "fixed"])(
  "detects BOM-less %s XP3 scenes, installs and reuses a verified patch",
  async (mode) => {
    using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vn-inspect-"));
    const game = path.join(temp.path, "Game");
    fs.mkdirSync(game);
    const original = Buffer.from("Open the gate[p]");
    let a = 1,
      b = 0;
    for (const v of original) {
      a = (a + v) % 65521;
      b = (b + a) % 65521;
    }
    const hash = b * 65536 + a;
    const key = mode === "fixed" ? Buffer.from([0x72]) : words(hash);
    const input = Buffer.from(original.map((v, i) => v ^ key[i % key.length]!)).toString("hex");
    const archive = protected_archive([{ input, hash }]);
    const source = path.join(game, "story.xp3");
    fs.writeFileSync(source, archive);
    fs.writeFileSync(path.join(game, "invalid.arc"), "junk");
    fs.writeFileSync(path.join(game, "ui.ttf"), "candidate");
    fs.writeFileSync(path.join(game, "old.wsc"), "skipped");
    vi.stubEnv("LG_XP3_CIPHER", undefined);
    try {
      const report = await inspect_game(game);
      expect(report.engines).toEqual(["KIRIKIRI"]);
      expect(report.fonts).toEqual(["ui.ttf"]);
      expect(report.files).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            file: "story.xp3",
            status: "readable",
            filter: mode === "fixed" ? "fixed XOR" : "adler-le",
            rows: 1,
          }),
          expect.objectContaining({ file: "invalid.arc", status: "failed" }),
          expect.objectContaining({ file: "old.wsc", status: "unsupported" }),
        ]),
      );
      const name = "Game/story.xp3";
      const entry = {
        source_path: source,
        file_path: name,
        source: { kind: "file" as const },
        siglus_root: game,
      };
      const { content } = await service.prepare_source(entry);
      const parsed = await service.parse_asset(name, content);
      const out = path.join(temp.path, "out");
      const context = {
        paths: { translated_path: out, bilingual_path: out },
        source_files: [{ path: name, file_type: "KIRIKIRI" }],
        asset_reader: async () => Buffer.from(content),
      };
      const rows = [{ ...parsed.items[0]!, dst: "Go outside", status: "PROCESSED" as const }];
      await service.write_items(rows, context);
      const target = path.join(out, name);
      fs.utimesSync(target, 1, 1);
      await service.write_items(rows, context);
      expect(fs.statSync(target).mtimeMs).toBe(1000);
      const { run_vn } = await import("../../../cli/vn-command");
      await run_vn(["install", out, name, source], temp.path);
      const installed = await service.prepare_source(entry);
      expect((await service.parse_asset(name, installed.content)).items[0]?.src).toBe("Go outside");
      await run_vn(["uninstall", source], temp.path);
      expect(fs.readFileSync(source)).toEqual(archive);
    } finally {
      vi.unstubAllEnvs();
    }
  },
);
