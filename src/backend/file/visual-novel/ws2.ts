import iconv from "iconv-lite";
import { create_item, type Item } from "../../../domain/item";
import { write_message_records } from "../shared/message-records";

// The codec can report no messages for short, dialogue-only WS2 streams.
// Only rewrite a completely understood sequence. Scripts with jumps need the full disassembler.
function parse_ws2(bytes: Uint8Array) {
  const plain = Buffer.from(bytes);
  for (let i = 0; i < plain.length; i++) plain[i] = (plain[i]! >>> 2) | (plain[i]! << 6);
  const records: { name: string; message: string; prefix: string; middle: Buffer; tail: Buffer }[] =
    [];
  let pos = 0;
  while (pos < plain.length) {
    if (plain[pos++] !== 0x15) return;
    const endName = plain.indexOf(0, pos);
    if (endName < pos + 3) return;
    const prefix = plain.toString("latin1", pos, pos + 3);
    if (prefix !== "%LC" && prefix !== "%LF") return;
    const nameBytes = plain.subarray(pos + 3, endName);
    pos = endName + 1;
    if (plain[pos] === 0) pos++;
    if (plain[pos] !== 0x14) return;
    const endVoice = plain.indexOf(0, pos + 5);
    if (endVoice < 0) return;
    const middle = plain.subarray(endName, endVoice + 1);
    pos = endVoice + 1;
    const endText = plain.indexOf(0, pos);
    if (endText < pos + 4 || plain.toString("latin1", endText - 4, endText) !== "%K%P") return;
    const textBytes = plain.subarray(pos, endText - 4);
    pos = endText + 1;
    if (plain[pos] === 0) pos++;
    const name = iconv.decode(nameBytes, "cp932"),
      message = iconv.decode(textBytes, "cp932");
    if (
      !iconv.encode(name, "cp932").equals(nameBytes) ||
      !iconv.encode(message, "cp932").equals(textBytes)
    )
      return;
    records.push({
      name,
      message,
      prefix,
      middle: Buffer.from(middle),
      tail: Buffer.from(plain.subarray(endText - 4, pos)),
    });
  }
  if (!records.length) return;
  return records;
}

export function try_dialogue_ws2(bytes: Uint8Array, file: string, items?: readonly Item[]) {
  const records = parse_ws2(bytes);
  if (!records) return;
  const original = records.map((record, row) =>
    create_item({
      file_type: "ADVHD",
      file_path: file,
      row,
      src: record.message,
      name_src: record.name,
    }),
  );
  const messages = records.map(({ name, message }) => ({ name, message }));
  if (items) write_message_records(messages, items, file);
  if (
    messages.every(
      (r, i) => r.message === original[i]!.src && r.name === (original[i]!.name_src ?? ""),
    )
  )
    return { items: original, bytes };
  function encode(value: string) {
    const encoded = iconv.encode(value, "cp932");
    if (value.includes("\0") || iconv.decode(encoded, "cp932") !== value)
      throw new Error("Unsupported WS2 text for CP932: " + file);
    return encoded;
  }
  const output = Buffer.concat(
    records.flatMap((r, i) => [
      Buffer.from("\x15" + r.prefix),
      encode(messages[i]!.name),
      r.middle,
      encode(messages[i]!.message),
      r.tail,
    ]),
  );
  const patched = output.map((byte) => (byte << 2) | (byte >>> 6));
  const checked = parse_ws2(patched);
  if (
    !checked ||
    checked.length !== messages.length ||
    messages.some((row, i) => row.name !== checked[i]!.name || row.message !== checked[i]!.message)
  )
    throw new Error("WS2 dialogue verification failed: " + file);
  return { items: original, bytes: patched };
}
