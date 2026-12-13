import { Database, backup } from "node:sqlite";
import { default_native_fs as fs } from "../../native/native-fs";

import type { Item } from "../../domain/item";
import { read_vn_items } from "./vn-review";

export async function copyTranslations(
  fresh: string,
  output: string,
  lookup: (item: Item) => Item | null | undefined,
) {
  for (const suffix of ["-wal", "-shm", "-journal"])
    if (fs.exists(output + suffix)) throw new Error("Existing SQLite sidecar");
  fs.create_file_exclusive(output);
  try {
    const source = new Database(fs.to_native_path(fresh), { readOnly: true });
    try {
      await backup(source, fs.to_native_path(output));
    } finally {
      source.close();
    }
    const rows = Array.from(read_vn_items(output));
    if (!rows.length) throw new Error("No VN rows in updated project");
    const db = new Database(fs.to_native_path(output));
    try {
      db.exec("PRAGMA trusted_schema=OFF; BEGIN IMMEDIATE");
      const write = db.prepare(
        "UPDATE items SET data=json_set(data,'$.dst',?,'$.name_dst',?,'$.status','PROCESSED') WHERE id=?",
      );
      let migrated = 0,
        preserved = 0;
      const review = [];
      for (const item of rows) {
        if (item.status !== "NONE" || item.dst || item.name_dst) {
          preserved++;
          continue;
        }
        const match = lookup(item);
        if (!match) {
          review.push({
            file: item.file_path,
            scene: item.tag,
            row: item.row + 1,
            reason: match === null ? "conflict" : "unmatched",
          });
          continue;
        }
        if (write.run(match.dst, match.name_dst, item.id!).changes !== 1)
          throw new Error("Missing updated row");
        migrated++;
      }
      db.exec("COMMIT");
      return { output, migrated, preserved, review };
    } finally {
      db.close();
    }
  } catch (error) {
    fs.unlink(output, { force: true });
    throw error;
  }
}
