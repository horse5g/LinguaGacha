import { expect, it, vi } from "vitest";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { default_native_fs as native } from "../../../native/native-fs";
import { write_patch } from "./patch-output";
import { applyBundle, bundle, compareFolders, snapshot, updates, fontPatch } from "./patch-kit";

it("compares game updates and builds verified incremental packages", async () => {
  using tmp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "kit-"));
  const dir = (name: string) => path.join(tmp.path, name);
  const first = dir("first"),
    second = dir("second"),
    delta = dir("delta"),
    file = dir("snapshot.json");
  for (const root of [first, second]) {
    write_patch(native, root, "data.arc", Buffer.from("base"), Buffer.from("same"));
    write_patch(native, root, "sub/a.arc", Buffer.from("a"), Buffer.from(root));
  }
  fs.writeFileSync(path.join(first, "menu.artemis.txt"), "original");
  fs.writeFileSync(path.join(second, "menu.scn"), "added");
  await snapshot(first, file);
  expect(await updates(file, second)).toMatchObject({
    removed: ["menu.artemis.txt"],
    added: ["menu.scn"],
  });
  await expect(snapshot(first, file)).rejects.toThrow();
  expect(await updates(file, second)).toEqual(await compareFolders(first, second));
  expect(await bundle(second, delta, first)).toMatchObject({
    changed: ["sub/a.arc"],
    unchanged: ["data.arc"],
  });
  expect(fs.existsSync(path.join(delta, "data.arc"))).toBe(false);
  fs.writeFileSync(path.join(second, "data.arc"), "edited");
  await expect(bundle(second, dir("bad"))).rejects.toThrow("Modified");
});
it("checks all targets before applying, rolls back failures and restores moved packages", async () => {
  using tmp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "kit-"));
  const dir = (name: string) => path.join(tmp.path, name);
  const game = dir("game"),
    out = dir("out"),
    pack = dir("portable");
  fs.mkdirSync(game);
  for (const name of ["a.arc", "b.arc"]) {
    fs.writeFileSync(path.join(game, name), name);
    write_patch(native, out, name, Buffer.from(name), Buffer.from("translated"));
  }
  await bundle(out, dir("initial"));
  fs.renameSync(dir("initial"), pack);
  expect(fs.readFileSync(path.join(pack, "Install.ps1"), "utf8")).toContain("Restore-Original");
  fs.writeFileSync(dir("game/b.arc"), "update");
  expect(() => applyBundle(pack, game, false)).toThrow("version");
  expect(fs.existsSync(dir("game/a.arc.lg-backup"))).toBe(false);
  fs.writeFileSync(dir("game/b.arc"), "b.arc");
  const original = native.create_file_exclusive.bind(native);
  const spy = vi.spyOn(native, "create_file_exclusive").mockImplementation((file) => {
    if (file.endsWith("b.arc.lg-backup")) throw new Error("busy");
    return original(file);
  });
  try {
    expect(() => applyBundle(pack, game, false)).toThrow("busy");
  } finally {
    spy.mockRestore();
  }
  expect(fs.readFileSync(dir("game/a.arc"), "utf8")).toBe("a.arc");
  expect(applyBundle(pack, game, false)).toHaveLength(2);
  expect(fs.readFileSync(dir("game/a.arc"), "utf8")).toBe("translated");
  expect(applyBundle(pack, game, true)).toHaveLength(2);
  expect(fs.readFileSync(dir("game/a.arc"), "utf8")).toBe("a.arc");
  const file = dir("portable/lg-patch.json");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("a.arc", "../a.arc"));
  expect(() => applyBundle(pack, game, false)).toThrow("relative");
});
it("packages a loose replacement font without changing the original", async () => {
  using tmp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "font-"));
  const dir = (name: string) => path.join(tmp.path, name);
  const f = Buffer.alloc(80);
  f.writeUInt32BE(65536);
  f.writeUInt16BE(1, 4);
  f.write("cmap", 12);
  f.writeUInt32BE(28, 20);
  f.writeUInt32BE(52, 24);
  f.writeUInt16BE(1, 30);
  f.writeUInt32BE(12, 36);
  f.writeUInt16BE(12, 40);
  f.writeUInt32BE(28, 44);
  f.writeUInt32BE(1, 52);
  f.writeUInt32BE(65, 56);
  f.writeUInt32BE(66, 60);
  fs.writeFileSync(dir("base.ttf"), f);
  f.writeUInt32BE(1, 64);
  fs.writeFileSync(dir("replacement.ttf"), f);
  fontPatch(tmp.path, "base.ttf", dir("replacement.ttf"), dir("out"));
  expect(fs.readFileSync(dir("base.ttf"))).not.toEqual(f);
  await bundle(dir("out"), dir("pack"));
  applyBundle(dir("pack"), tmp.path, false);
  expect(fs.readFileSync(dir("base.ttf"))).toEqual(f);
  applyBundle(dir("pack"), tmp.path, true);
  expect(fs.readFileSync(dir("base.ttf"))).not.toEqual(f);
});
