import { Database } from "node:sqlite";
import { create_item, type Item } from "../../domain/item";
import { default_native_fs as fs } from "../../native/native-fs";
import { read_json_record } from "../../domain/json";

// Standalone CLI review must not migrate the user's project or start a translation task.
export function* read_vn_items(project: string): Generator<Item> {
  const db = new Database(fs.to_native_path(project), { readOnly: true });
  try {
    db.exec("PRAGMA trusted_schema=OFF");
    const rows = db.prepare(
      "SELECT i.id, i.data, a.file_type FROM items i JOIN assets a ON a.path=json_extract(i.data,'$.file_path') WHERE a.file_type IN ('KIRIKIRI','CATSYSTEM2','ARTEMIS','ADVHD','SIGLUS') ORDER BY i.id",
    );
    for (const row of rows.iterate()) {
      const data = read_json_record(JSON.parse(String(row["data"])));
      yield create_item({ ...data, id: row["id"], file_type: row["file_type"] });
    }
  } finally {
    db.close();
  }
}
