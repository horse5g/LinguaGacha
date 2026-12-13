import { scene_directory } from "./siglus-pack";
import { read_siglus_source } from "./siglus-source";
import { is_json_record } from "../../../domain/json";
import { execFile } from "node:child_process";
import { default_native_fs as fs } from "../../../native/native-fs";
import path from "node:path";
import { promisify } from "node:util";
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { create_item, type Item } from "../../../domain/item";
import { index_message_items } from "../shared/message-records";
import { read_translation_for_generation } from "../shared/translation-generation-text";
import { siglus_command, with_scene_directory } from "./scene-tools";

const run = promisify(execFile);
const columns = ["index", "kind", "original", "replacement"];
type TextRow = { index: string; kind: string; original: string; replacement: string };
function decode_text(value: string) {
  return value.replace(/\\(\\|n|r|t|u[dD][89a-fA-F][\da-fA-F]{2})/gu, (_, escape: string) => {
    if (escape.startsWith("u")) return String.fromCharCode(parseInt(escape.slice(1), 16));
    return ({ n: "\n", r: "\r", t: "\t" } as Record<string, string>)[escape] ?? "\\";
  });
}

function encode_text(value: string) {
  return value.replace(
    /[\\\n\r\t\uD800-\uDFFF]/gu,
    (ch) =>
      ({ "\\": "\\\\", "\n": "\\n", "\r": "\\r", "\t": "\\t" } as Record<string, string>)[ch] ??
      "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"),
  );
}

export async function convert_siglus(
  bytes: Uint8Array,
  file: string,
  items?: readonly Item[],
  signal?: AbortSignal,
) {
  const { pack: source, settings } = read_siglus_source(bytes);
  const { scenes, data } = scene_directory(source);
  return with_scene_directory(async (cwd) => {
    const command = siglus_command();
    const profile = settings ? String(settings.profile) : process.env.LG_SIGLUS_PROFILE || "0";
    const key = settings
      ? settings.key
        ? path.join(cwd, "key.txt")
        : undefined
      : process.env.LG_SIGLUS_KEY_FILE;
    if (settings?.key && key) await fs.write_file(key, Buffer.from(settings.key, "hex"));
    const flags = [...command.args, "--const-profile", profile, "-m"];
    const args = [cwd, ...(key ? ["--angou", path.resolve(key)] : [])];
    const options = { cwd, signal, windowsHide: true, maxBuffer: 16 * 1024 * 1024 };
    async function textmap(apply = false) {
      try {
        await run(command.executable, [...flags, ...(apply ? ["--apply"] : []), ...args], options);
      } catch (error) {
        signal?.throwIfAborted();
        if (!key) throw error;
        // The codec includes the key bytes in its diagnostic stream.
        throw new Error(
          "Siglus scene text conversion failed for " + file + " using profile " + profile,
        );
      }
    }
    for (const scene of scenes) {
      signal?.throwIfAborted();
      await fs.write_file(path.join(cwd, scene.dat), source.subarray(scene.start, scene.end));
    }
    if (scenes.length) await textmap();
    const result: Item[] = [];
    const messages: { message: string; record: TextRow }[] = [];
    const maps: TextRow[][] = [];
    function read_map(dat: string): TextRow[] {
      const csv = fs.read_file(path.join(cwd, dat + ".csv"));
      return parse(csv, { bom: true, columns: true, skip_empty_lines: true }) as TextRow[];
    }
    for (const scene of scenes) {
      const rows = read_map(scene.dat);
      maps.push(rows);
      for (const record of rows) {
        if (!columns.every((column) => Object.hasOwn(record, column)))
          throw new Error("Invalid Siglus text map");
        const message = decode_text(record.original);
        result.push(
          create_item({
            file_type: "SIGLUS",
            file_path: file,
            row: messages.length,
            src: message,
            tag: scene.name,
            extra_field: {
              index: record.index,
              kind: record.kind,
              ...(settings && { profile: settings.profile, profile_source: settings.method }),
            },
            status: record.kind === "3" ? "EXCLUDED" : "NONE",
          }),
        );
        messages.push({ message, record });
      }
    }
    let changed = false;
    for (const [row, item] of index_message_items(messages, items ?? [], file)) {
      const location = result[row]!;
      if (
        item.tag !== location.tag ||
        !is_json_record(item.extra_field) ||
        item.extra_field.index !== messages[row]!.record.index
      )
        throw new Error("Siglus scene or string index changed: " + file);
      const value = read_translation_for_generation(item);
      if (value === undefined || value === item.src) continue;
      messages[row]!.record.replacement = encode_text(value);
      changed = true;
    }
    if (!changed) return { items: result, bytes: source, changed: false };
    for (const [i, scene] of scenes.entries())
      await fs.write_file(
        path.join(cwd, scene.dat + ".csv"),
        stringify(maps[i]!, { columns, header: true }),
      );
    await textmap(true);
    // Scene offsets are relative to the data section. Retain inter-scene gaps and embedded source after it.
    const prefix = Buffer.from(source.subarray(0, data));
    const parts: Buffer[] = [prefix];
    let cursor = data,
      relative = 0;
    for (const scene of scenes) {
      const gap = source.subarray(cursor, scene.start);
      const dat = fs.read_file(path.join(cwd, scene.dat));
      relative += gap.length;
      prefix.writeUInt32LE(relative, scene.entry);
      prefix.writeUInt32LE(dat.length, scene.entry + 4);
      parts.push(gap, dat);
      relative += dat.length;
      cursor = scene.end;
    }
    const output = Buffer.concat([...parts, source.subarray(cursor)]);
    const verified = scene_directory(output);
    if (verified.scenes.length !== scenes.length)
      throw new Error("Siglus scene count changed: " + file);
    for (const [i, scene] of verified.scenes.entries()) {
      if (scene.name !== scenes[i]!.name) throw new Error("Siglus scene order changed: " + file);
      await fs.write_file(path.join(cwd, scene.dat), output.subarray(scene.start, scene.end));
      await fs.remove_async(path.join(cwd, scene.dat + ".csv"), { force: true, recursive: false });
    }
    await textmap();
    for (const [i, scene] of verified.scenes.entries()) {
      const actual = read_map(scene.dat);
      const expected = maps[i]!;
      if (
        actual.length !== expected.length ||
        expected.some((row, j) => {
          const check = actual[j]!;
          return (
            row.index !== check.index ||
            row.kind !== check.kind ||
            decode_text(row.replacement) !== decode_text(check.original)
          );
        })
      )
        throw new Error("Siglus dialogue verification failed: " + file + " / " + scene.name);
    }
    return { items: result, changed: true, bytes: output };
  });
}
