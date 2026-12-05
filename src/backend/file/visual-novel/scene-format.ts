import { execFile } from "node:child_process";
import { default_native_fs as fs } from "../../../native/native-fs";
import { scene_tool, with_scene_directory } from "./scene-tools";
import path from "node:path";
import { promisify } from "node:util";
import { create_item, type Item } from "../../../domain/item";
import { is_json_record, type JsonRecord } from "../../../domain/json";
import { write_message_records } from "../shared/message-records";

const run = promisify(execFile);
const scripts = {
  ".cst": "cat-system",
  ".ast": "artemis",
  ".asb": "artemis-asb",
  ".txt": "artemis-txt",
} as const;
export type SceneType = "CATSYSTEM2" | "ARTEMIS";
type Message = JsonRecord & { message: string };

export async function convert_scene(
  type: SceneType,
  bytes: Uint8Array,
  file: string,
  items?: readonly Item[],
  signal?: AbortSignal,
): Promise<{ items: Item[]; bytes: Uint8Array }> {
  const extension = path.extname(file).toLowerCase() as keyof typeof scripts;
  if (!Object.hasOwn(scripts, extension) || (type === "CATSYSTEM2") !== (extension === ".cst"))
    throw new Error("Unexpected scene extension: " + file);
  const executable = process.env.LG_MSG_TOOL || scene_tool("msg_tool");
  return with_scene_directory(async (cwd) => {
    const source = "original" + extension;
    const patched = "translated" + extension;
    const json = "messages.json";
    const options = { cwd, windowsHide: true, signal, timeout: 120_000 };
    const flags = ["-t", scripts[extension], "-T", "json"];
    await fs.write_file(path.join(cwd, source), bytes);
    async function execute(args: string[]) {
      const { stdout, stderr } = await run(executable, args, options);
      const report = stdout + stderr;
      if (/Error: [1-9]/u.test(report)) throw new Error("Scene conversion failed: " + report);
      return report;
    }
    const report = await execute(["export", ...flags, source, json]);
    if (/No messages found/u.test(report) && /Error: 0/u.test(report)) {
      write_message_records([], items ?? [], file);
      return { items: [], bytes };
    }
    const records: unknown = JSON.parse(
      fs.read_text_file(path.join(cwd, json)).replace(/^\uFEFF/u, ""),
    );
    if (
      !Array.isArray(records) ||
      !records.every((r): r is Message => is_json_record(r) && typeof r.message === "string")
    )
      throw new Error("Invalid scene text records: " + file);
    const original = records.map((record, row) =>
      create_item({
        file_type: type,
        file_path: file,
        src: record.message,
        name_src: record.name,
        row,
      }),
    );
    if (items) {
      const before = JSON.stringify(records);
      write_message_records(records, items, file);
      if (JSON.stringify(records) !== before) {
        await fs.write_file(path.join(cwd, json), JSON.stringify(records));
        await execute(["import", ...flags, source, json, patched]);
        return { items: original, bytes: fs.read_file(path.join(cwd, patched)) };
      }
    }
    return { items: original, bytes };
  });
}
