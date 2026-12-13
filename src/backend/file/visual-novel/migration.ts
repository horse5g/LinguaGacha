import { read_json_record } from "../../../domain/json";
import type { Item } from "../../../domain/item";
// Positions change after insertions. Retain the new asset, engine-specific
// addresses and commands, and only transfer unambiguous translation fields.
function identity(item: Item) {
  const extra = read_json_record(item.extra_field);
  return JSON.stringify([
    item.file_type,
    item.file_path,
    item.tag,
    extra["label"],
    extra["kind"],
    item.name_src,
    item.src,
  ]);
}
export async function migrateVn(previous: string, fresh: string, output: string) {
  const { read_vn_items } = await import("../../database/vn-review");
  const { copyTranslations } = await import("../../database/vn-migration");
  const candidates = new Map<string, Item | null>();
  for (const item of read_vn_items(previous)) {
    if (item.status !== "PROCESSED" || !item.dst || !item.src) continue;
    const key = identity(item),
      known = candidates.get(key);
    if (known === undefined) candidates.set(key, item);
    else if (known && (known.dst !== item.dst || known.name_dst !== item.name_dst))
      candidates.set(key, null);
  }
  if (!candidates.size) throw new Error("No completed VN translations");
  return copyTranslations(fresh, output, (item) => candidates.get(identity(item)));
}
