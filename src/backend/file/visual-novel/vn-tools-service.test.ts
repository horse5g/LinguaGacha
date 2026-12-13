import { expect, it } from "vitest";
import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { default_native_fs as native } from "../../../native/native-fs";
import { GameDirectoryOperations } from "../shared/game/game-directory-operations";
import { write_patch } from "./patch-output";
import { VnToolsService } from "./vn-tools-service";

it("requires confirmation and locates nested patch receipts under directory exclusion", async () => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vn-desktop-"));
  const directories = new GameDirectoryOperations();
  const service = new VnToolsService(directories);
  const out = path.join(temp.path, "export");
  const name = "Game/data/story.xp3";
  const game = path.join(temp.path, "story.xp3");
  fs.writeFileSync(game, "original");
  write_patch(native, out, name, Buffer.from("original"), Buffer.from("patched"), "test");
  const request = { game, patch: path.join(out, name), action: "install" };
  await expect(service.patch(request)).rejects.toMatchObject({ code: "request.validation_failed" });
  await directories.run([temp.path], async () => {
    await expect(service.patch({ ...request, confirmed: true })).rejects.toMatchObject({
      code: "file.busy",
    });
  });
  expect(fs.readFileSync(game, "utf8")).toBe("original");
  await service.patch({ ...request, confirmed: true });
  expect(fs.readFileSync(game, "utf8")).toBe("patched");
  await service.patch({ game, action: "restore", confirmed: true });
  expect(fs.readFileSync(game, "utf8")).toBe("original");
});
it("rejects relative paths and unexpected review formats before reading", async () => {
  const service = new VnToolsService(new GameDirectoryOperations());
  await expect(service.inspect({ folder: "relative" })).rejects.toMatchObject({
    code: "request.validation_failed",
  });
  await expect(
    service.review({ project: path.resolve("test.lg"), font: path.resolve("test.exe") }),
  ).rejects.toMatchObject({ code: "request.validation_failed" });
});

it("reports which optional review input failed", async () => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vn-optional-"));
  const service = new VnToolsService(new GameDirectoryOperations());
  const project = path.join(temp.path, "review.lg");
  for (const [key, file] of [
    ["font", "bad.ttf"],
    ["terms", "bad.json"],
  ] as const) {
    const input = path.join(temp.path, file);
    fs.writeFileSync(input, "invalid");
    await expect(service.review({ project, [key]: input })).rejects.toMatchObject({
      code: "file.parse_failed",
      public_details: { file: input },
    });
  }
});
