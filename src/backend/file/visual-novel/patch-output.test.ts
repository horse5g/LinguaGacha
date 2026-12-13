import { expect, it, vi } from "vitest";
import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { default_native_fs as native } from "../../../native/native-fs";
import { create_item } from "../../../domain/item";
import {
  install_patch,
  restore_patch,
  previous_exports,
  patch_revision,
  reusable_patch,
  write_patch,
} from "./patch-output";

function fixture(root: string) {
  const game = path.join(root, "game", "data.xp3"),
    out = path.join(root, "out"),
    name = "Game/data.xp3";
  const source = Buffer.from("original"),
    patch = Buffer.from("translated");
  fs.mkdirSync(path.dirname(game));
  fs.writeFileSync(game, source);
  const revision = patch_revision(source, [create_item({ dst: "left", status: "PROCESSED" })]);
  write_patch(native, out, name, source, patch, revision);
  return { game, out, name, source, patch, revision };
}
it("reuses verified output and invalidates revisions on source, translation, or patch changes", () => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vn-output-"));
  const { out, name, revision, source } = fixture(temp.path);
  expect(reusable_patch(native, out, name, revision)).toBe(true);
  const next = out + "_20261213_101010";
  expect(reusable_patch(native, next, name, revision, source, previous_exports(native, next))).toBe(
    true,
  );
  expect(fs.readFileSync(path.join(next, name), "utf8")).toBe("translated");
  expect(
    reusable_patch(
      native,
      out,
      name,
      patch_revision(source, [create_item({ dst: "right", status: "PROCESSED" })]),
    ),
  ).toBe(false);
  expect(
    reusable_patch(
      native,
      out,
      name,
      patch_revision(Buffer.from("update"), [create_item({ dst: "left", status: "PROCESSED" })]),
    ),
  ).toBe(false);
  fs.writeFileSync(path.join(out, name), "edited");
  expect(reusable_patch(native, out, name, revision)).toBe(false);
});
it("saves the exact original, refuses unrelated edits and restores without the export folder", () => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vn-install-"));
  const { game, out, name, source, patch } = fixture(temp.path);
  expect(() => install_patch(native, out, "../data.xp3", game)).toThrow("outside");
  fs.writeFileSync(path.join(out, name), "corrupt");
  expect(() => install_patch(native, out, name, game)).toThrow("mismatch");
  expect(fs.readFileSync(game)).toEqual(source);
  fs.writeFileSync(path.join(out, name), patch);
  fs.writeFileSync(game, "other version");
  expect(() => install_patch(native, out, name, game)).toThrow("mismatch");
  fs.writeFileSync(game, source);
  fs.writeFileSync(game + ".lg-backup", "preexisting");
  expect(() => install_patch(native, out, name, game)).toThrow();
  expect(fs.readFileSync(game + ".lg-backup", "utf8")).toBe("preexisting");
  fs.unlinkSync(game + ".lg-backup");
  const { backup } = install_patch(native, out, name, game);
  expect(fs.readFileSync(backup)).toEqual(source);
  expect(fs.readFileSync(game)).toEqual(patch);
  fs.writeFileSync(backup, "damaged");
  expect(() => restore_patch(native, game)).toThrow("changed");
  expect(fs.readFileSync(game)).toEqual(patch);
  fs.writeFileSync(backup, source);
  fs.renameSync(out, out + "-moved");
  fs.writeFileSync(game, "new update");
  expect(() => restore_patch(native, game)).toThrow("changed");
  expect(fs.readFileSync(game, "utf8")).toBe("new update");
  fs.writeFileSync(game, patch);
  restore_patch(native, game);
  expect(fs.readFileSync(game)).toEqual(source);
  expect(fs.existsSync(backup)).toBe(false);
});
it("leaves the original intact when installation fails", () => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vn-failure-"));
  const { game, out, name, source } = fixture(temp.path);
  const write = native.write_file_atomic.bind(native);
  const spy = vi.spyOn(native, "write_file_atomic").mockImplementation((target, data) => {
    if (target === game) throw new Error("busy");
    write(target, data);
  });
  try {
    expect(() => install_patch(native, out, name, game)).toThrow("busy");
  } finally {
    spy.mockRestore();
  }
  expect(fs.readFileSync(game)).toEqual(source);
  expect(fs.existsSync(game + ".lg-backup")).toBe(false);
});
