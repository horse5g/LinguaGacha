import { it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Database } from "node:sqlite";
import { run_vn } from "./vn-command";

it("reports name, term and repeated line conflicts without modifying the project", async () => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vn-review-"));
  const project = path.join(temp.path, "test.lg");
  const db = new Database(project);
  try {
    db.exec(
      "CREATE TABLE assets(path TEXT,file_type TEXT);CREATE TABLE items(id INTEGER PRIMARY KEY,data TEXT);INSERT INTO assets VALUES('intro.ks','KIRIKIRI')",
    );
    const insert = db.prepare("INSERT INTO items(data) VALUES(?)");
    for (const [row, dst, name_dst] of [
      [0, "Door", "A"],
      [1, "Gate", "B"],
      [2, "Ignored", "C"],
    ] as const)
      insert.run(
        JSON.stringify({
          file_path: "intro.ks",
          row,
          src: "扉",
          name_src: "あ",
          dst,
          name_dst,
          status: row === 2 ? "EXCLUDED" : "PROCESSED",
        }),
      );
  } finally {
    db.close();
  }
  const before = fs.readFileSync(project);
  const terms = path.join(temp.path, "terms.json");
  fs.writeFileSync(terms, JSON.stringify({ 扉: "Door" }));
  const report = JSON.parse(await run_vn(["review", project, "--terms", terms], temp.path));
  expect(report.processed).toBe(2);
  expect(report.conflicts).toHaveLength(2);
  expect(report.terminology).toEqual([{ at: "intro.ks / #2", source: "扉", expected: "Door" }]);
  expect(report.missing_glyphs).toBeNull();
  const font = path.resolve("public/fonts/MonaspaceNeon.ttf");
  const checked = JSON.parse(await run_vn(["review", project, "--font", font], temp.path));
  expect(checked.missing_glyphs).toEqual([]);
  expect(fs.readFileSync(project)).toEqual(before);
  await expect(run_vn(["install", "bad"], temp.path)).rejects.toThrow("vn install");
});

it("returns usage exit code 2 for invalid dictionaries before opening the project", async () => {
  using temp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "vn-terms-"));
  const terms = path.join(temp.path, "terms.json");
  for (const invalid of [[], { key: "" }, { key: 1 }]) {
    fs.writeFileSync(terms, JSON.stringify(invalid));
    await expect(run_vn(["review", "novel.lg", "--terms", terms], temp.path)).rejects.toMatchObject(
      { exitCode: 2 },
    );
  }
});

it("migrates only matching dialogue into a separate copy of the new release", async () => {
  using tmp = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "migrate-"));
  const file = (name: string) => path.join(tmp.path, name + ".lg");
  function project(name: string, rows: string[][]) {
    const db = new Database(file(name));
    try {
      db.exec(
        "CREATE TABLE assets(path TEXT,file_type TEXT);CREATE TABLE items(id INTEGER PRIMARY KEY,data TEXT);INSERT INTO assets VALUES('a.arc','ADVHD')",
      );
      for (const [src, dst] of rows)
        db.prepare("INSERT INTO items(data) VALUES(?)").run(
          JSON.stringify({
            file_path: "a.arc",
            tag: "main",
            src,
            dst,
            status: dst ? "PROCESSED" : "NONE",
            extra_field: { offset: name },
          }),
        );
    } finally {
      db.close();
    }
  }
  project("old", [
    ["A", "yes"],
    ["B", "ok"],
    ["B", "sure"],
    ["C", "old"],
  ]);
  project("fresh", [
    ["new", ""],
    ["B", ""],
    ["A", ""],
    ["C", "custom"],
  ]);
  const before = fs.readFileSync(file("fresh"));
  const args = ["migrate", file("old"), file("fresh"), file("copy")];
  expect(JSON.parse(await run_vn(args, tmp.path))).toMatchObject({
    migrated: 1,
    preserved: 1,
    review: [{ reason: "unmatched" }, { reason: "conflict" }],
  });
  expect(fs.readFileSync(file("fresh"))).toEqual(before);
  await expect(run_vn(args, tmp.path)).rejects.toThrow();
  const db = new Database(file("copy"));
  try {
    expect(
      JSON.parse(String(db.prepare("SELECT data FROM items WHERE id=3").get()?.["data"])),
    ).toMatchObject({ dst: "yes", status: "PROCESSED", extra_field: { offset: "fresh" } });
  } finally {
    db.close();
  }
});
