import { deflateSync, inflateSync } from "node:zlib";
import { isUtf8 } from "node:buffer";
import iconv from "iconv-lite";
import { create_item, type Item } from "../../../domain/item";
import { write_message_records } from "../shared/message-records";

// KiriKiri TextStream modes 0 and 1 are involutions over UTF-16 code units.
function transform_units(input: Buffer, mode: number) {
  const output = Buffer.from(input);
  for (let i = 0; i < output.length; i += 2) {
    const unit = output.readUInt16LE(i);
    if (mode === 0 && unit < 32) continue;
    const value =
      mode === 0
        ? unit ^ ((unit & 0xfe) << 8) ^ 1
        : ((unit & 0xaaaa) >>> 1) | ((unit & 0x5555) << 1);
    output.writeUInt16LE(value, i);
  }
  return output;
}

function open_text(raw: Buffer) {
  if (raw[0] !== 0xfe || raw[1] !== 0xfe) return { plain: raw, encode: (bytes: Buffer) => bytes };
  const mode = raw[2]!;
  if (raw.length < 5 || mode > 2 || raw.readUInt16LE(3) !== 0xfeff)
    throw new Error("Invalid KAG SimpleCrypt header");
  const header = raw.subarray(0, 5);
  const bom = header.subarray(3);
  if (mode !== 2) {
    if ((raw.length - 5) % 2) throw new Error("Truncated KAG SimpleCrypt data");
    return {
      plain: Buffer.concat([bom, transform_units(raw.subarray(5), mode)]),
      encode: (bytes: Buffer) => Buffer.concat([header, transform_units(bytes.subarray(2), mode)]),
    };
  }
  if (raw.length < 21 || raw.readBigUInt64LE(5) !== BigInt(raw.length - 21))
    throw new Error("Invalid compressed KAG size");
  const length = Number(raw.readBigUInt64LE(13));
  if (length > 128 * 1024 * 1024 || length % 2) throw new Error("Invalid expanded KAG size");
  const body = inflateSync(raw.subarray(21), { maxOutputLength: Math.max(1, length) });
  if (body.length !== length) throw new Error("Corrupt compressed KAG text");
  return {
    plain: Buffer.concat([bom, body]),
    encode: (bytes: Buffer) => {
      const data = deflateSync(bytes.subarray(2));
      const sizes = Buffer.alloc(16);
      sizes.writeBigUInt64LE(BigInt(data.length));
      sizes.writeBigUInt64LE(BigInt(bytes.length - 2), 8);
      return Buffer.concat([header, sizes, data]);
    },
  };
}

function parse_kag(bytes: Uint8Array, file: string) {
  const { plain: raw, encode } = open_text(Buffer.from(bytes));
  const encoding =
    raw[0] === 255 && raw[1] === 254
      ? "utf16le"
      : raw[0] === 254 && raw[1] === 255
        ? "utf16be"
        : isUtf8(raw)
          ? "utf8"
          : "cp932";
  const text = iconv.decode(raw, encoding, { stripBOM: false });
  if (text.includes("\0") || !iconv.encode(text, encoding).equals(raw))
    throw new Error("Unsupported KAG encoding: " + file);
  const records: {
    message: string;
    start: number;
    end: number;
    label: string;
    target: string;
    storage: string;
    choice: boolean;
    quote?: string;
    system?: boolean;
    ambiguous?: boolean;
  }[] = [];
  const labels = new Set<string>();
  const duplicate_labels = new Set<string>();
  let label = "";
  let target = "";
  let storage = "";
  let choice = false;
  function track_link(command: string) {
    if (!/^(?:endlink|link)(?:\s|$)/iu.test(command)) return;
    choice = /^link(?:\s|$)/iu.test(command);
    target = storage = "";
    if (!choice) return;
    // Consume quoted arguments as units so script expressions cannot supply fake destinations.
    const attrs = new Map<string, string>();
    for (const match of command.matchAll(/\s+([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s'"]+))/gu))
      attrs.set(match[1]!.toLowerCase(), match[2] ?? match[3] ?? match[4] ?? "");
    const file = attrs.get("storage") ?? "";
    const destination = attrs.get("target") ?? "";
    if (file && (!/\.ks$/iu.test(file) || /[&%:$*?]/u.test(file))) return;
    if (destination && !/^\*[^&%\s]+$/u.test(destination)) return;
    target = destination;
    storage = file;
  }
  function caption(command: string, offset: number) {
    const tag = /^(glink|dialog)\s/iu.exec(command);
    if (!tag) return;
    const system = tag[1]!.toLowerCase() === "dialog";
    for (const match of command.matchAll(/\s+([\w-]+)\s*=\s*("[^"]*"|'[^']*'|[^\s'"]+)/gu)) {
      if (match[1]!.toLowerCase() !== "text") continue;
      const raw = match[2]!;
      if (!/^["']/u.test(raw)) return;
      const message = raw.slice(1, -1);
      if (!message.trim() || /^[&%]/u.test(message)) return;
      const start = offset + match.index + match[0].length - raw.length + 1;
      const saved = { choice, storage, target };
      if (!system) track_link(command.slice(1));
      records.push({
        message,
        start,
        end: start + message.length,
        label,
        choice: !system,
        storage: system ? "" : storage,
        target: system ? "" : target,
        quote: raw[0]!,
        system,
      });
      ({ choice, storage, target } = saved);
      return;
    }
  }
  let block = "";
  for (const line of text.matchAll(/[^\r\n]+/gu)) {
    const value = line[0].trim();
    if (!block && value.startsWith("*")) {
      label = value.split("|")[0]!.trim();
      if (labels.has(label)) duplicate_labels.add(label);
      labels.add(label);
      track_link("endlink");
    }
    if (!value || /^[;*]/u.test(value)) continue;
    if (value.startsWith("@")) {
      if (!block) {
        track_link(value.slice(1));
        caption(value.slice(1), line.index + line[0].indexOf(value) + 1);
      }
      const tag = value.slice(1).split(/\s/u)[0]!.toLowerCase();
      if (block) {
        if (tag === block) block = "";
      } else if (tag === "iscript" || tag === "macro") {
        block = tag === "iscript" ? "endscript" : "endmacro";
      }
      continue;
    }
    // A doubled opening bracket is literal text. Resume after the matching end tag on this line.
    for (const token of line[0].matchAll(/\[\[|\[(?:"[^"]*"|'[^']*'|[^\]"'])*\]|[^[]+|\[/gu)) {
      const part = token[0];
      if (part.startsWith("[")) {
        if (part === "[") break;
        if (!block) {
          track_link(part.slice(1, -1));
          caption(part.slice(1, -1), line.index + token.index + 1);
        }
        const tag = part.slice(1, -1).split(/\s/u)[0]!.toLowerCase();
        if (block) {
          if (tag === block) block = "";
        } else if (tag === "iscript" || tag === "macro")
          block = tag === "iscript" ? "endscript" : "endmacro";
        continue;
      }
      if (block) continue;
      const message = part.trim();
      if (!message) continue;
      const start = line.index + token.index + part.indexOf(message);
      records.push({ message, start, end: start + message.length, label, target, storage, choice });
    }
  }
  for (const record of records) if (duplicate_labels.has(record.label)) record.ambiguous = true;
  return { records, text, encoding, encode };
}

export function convert_kag(bytes: Uint8Array, file: string, items?: readonly Item[]) {
  const { records, text, encoding, encode } = parse_kag(bytes, file);
  const original = records.map(
    ({ message, label, target, storage, choice, system, ambiguous }, row) =>
      create_item({
        file_type: "KIRIKIRI",
        file_path: file,
        src: message,
        row,
        ...(label || choice || system
          ? {
              extra_field: {
                label,
                target,
                ...(system && { kind: "system" }),
                ...(ambiguous && { ambiguous: true }),
                ...(choice && { kind: "choice" }),
                ...(storage && { storage }),
              },
            }
          : {}),
      }),
  );
  if (items) write_message_records(records, items, file);
  let cursor = 0;
  const out: string[] = [];
  for (const { message, start, end, quote } of records) {
    if (message === text.slice(start, end)) continue;
    if (
      /[\r\n\0[]|^\s*[@;*]/u.test(message) ||
      (quote && (message.includes(quote) || /^[&%]/u.test(message) || /[\]\\]/u.test(message))) ||
      iconv.decode(iconv.encode(message, encoding), encoding) !== message
    )
      throw new Error("Translation contains a KAG command or unsupported character: " + file);
    out.push(text.slice(cursor, start), message);
    cursor = end;
  }
  if (!cursor) return { items: original, bytes };
  const output = encode(iconv.encode(out.join("") + text.slice(cursor), encoding));
  const checked = parse_kag(output, file).records;
  if (
    checked.length !== records.length ||
    records.some(
      (record, i) =>
        record.message !== checked[i]!.message ||
        record.label !== checked[i]!.label ||
        record.target !== checked[i]!.target ||
        record.storage !== checked[i]!.storage ||
        record.choice !== checked[i]!.choice ||
        record.quote !== checked[i]!.quote,
    )
  )
    throw new Error("KAG dialogue verification failed: " + file);
  return { items: original, bytes: output };
}
