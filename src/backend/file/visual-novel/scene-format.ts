import { try_dialogue_ws2 } from "./ws2";
import { convert_kag } from "./kag";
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
  ".scn": "kirikiri-scn",
  ".ws2": "will-plus-ws2",
  ".cst": "cat-system",
  ".ast": "artemis",
  ".asb": "artemis-asb",
  ".txt": "artemis-txt",
} as const;
export type SceneType = "CATSYSTEM2" | "ARTEMIS" | "KIRIKIRI" | "ADVHD";
type Message = JsonRecord & { message: string };

export async function convert_scene(
  type: SceneType,
  bytes: Uint8Array,
  file: string,
  items?: readonly Item[],
  signal?: AbortSignal,
): Promise<{ items: Item[]; bytes: Uint8Array }> {
  const suffix = path.extname(file).toLowerCase();
  if (type === "KIRIKIRI" && suffix === ".ks") return convert_kag(bytes, file, items);
  const extension = suffix as keyof typeof scripts;
  if (
    !Object.hasOwn(scripts, extension) ||
    (type === "CATSYSTEM2") !== (extension === ".cst") ||
    (type === "ADVHD") !== (extension === ".ws2") ||
    (type === "KIRIKIRI") !== (extension === ".scn")
  )
    throw new Error("Unexpected scene extension: " + file);
  if (type === "ADVHD") {
    const dialogue = try_dialogue_ws2(bytes, file, items);
    if (dialogue) return dialogue;
  }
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
        for (const [row, record] of records.entries()) {
          if (record.message === original[row]!.src) continue;
          if (extension === ".txt" && /[\r\n\0]|^\s*\*/u.test(record.message))
            throw new Error(
              "Artemis text must fit one line and cannot start with a label: " +
                file +
                " row " +
                (row + 1),
            );
          if (extension === ".cst" && record.message.includes("\\n"))
            throw new Error(
              "CatSystem2 interprets a literal backslash-n as a line break: " +
                file +
                " row " +
                (row + 1),
            );
        }
        await fs.write_file(path.join(cwd, json), JSON.stringify(records));
        await execute(["import", ...flags, source, json, patched]);
        // Some WS2 revisions have fixed-size strings. Detect truncation or encoding loss before writing a patch.
        const check = "verified.json";
        const verification = await execute(["export", ...flags, patched, check]);
        if (/No messages found/u.test(verification))
          throw new Error("The patched script lost all readable dialogue: " + file);
        const verified: unknown = JSON.parse(
          fs.read_text_file(path.join(cwd, check)).replace(/^\uFEFF/u, ""),
        );
        if (
          !Array.isArray(verified) ||
          verified.length !== records.length ||
          records.some(
            (record, i) =>
              record.message !== verified[i]?.message || record.name !== verified[i]?.name,
          )
        )
          throw new Error("Patched dialogue or speaker failed round-trip verification: " + file);
        return { items: original, bytes: fs.read_file(path.join(cwd, patched)) };
      }
    }
    return { items: original, bytes };
  });
}
