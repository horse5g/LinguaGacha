import { contains_xp3, open_xp3, xp3_script } from "./xp3";
import { kif_cipher } from "./kif-cipher";
import { createHash } from "node:crypto";
import type { Item } from "../../../domain/item";
import { is_json_record } from "../../../domain/json";
import type { NativeFs } from "../../../native/native-fs";
import { convert_scene, type SceneType } from "./scene-format";

type Member = { name: string; field: number; offset: number; size: number };
type Directory = {
  end: number;
  members: Member[];
  cipher?: ReturnType<typeof kif_cipher>;
  key?: Buffer;
};

export function archive_type(file: string): SceneType | undefined {
  if (/\.xp3$/iu.test(file)) return "KIRIKIRI";
  if (/\.arc$/iu.test(file)) return "ADVHD";
  if (/\.int$/iu.test(file)) return "CATSYSTEM2";
  if (/\.pfs(?:\.\d{3})?$/iu.test(file)) return "ARTEMIS";
  return undefined;
}

function directory(bytes: Buffer, length: number, type: SceneType): Directory {
  const word = (at: number) => bytes.readUInt32LE(at);
  function member(name: string, field: number): Member {
    return { name, field, offset: word(field), size: word(field + 4) };
  }
  if (type === "ADVHD") {
    const count = word(0),
      end = 8 + word(4);
    if (end > length || end > bytes.length || !count || count > word(4) / 12)
      throw new RangeError("Invalid AdvHD directory");
    const members: Member[] = [];
    let pos = 8;
    for (let i = 0; i < count; i++) {
      const field = pos,
        size = word(pos),
        offset = end + word(pos + 4);
      const start = pos + 8;
      pos = start;
      while (pos + 2 <= end && bytes.readUInt16LE(pos) !== 0) pos += 2;
      if (pos === start || pos + 2 > end || offset + size > length)
        throw new RangeError("Invalid AdvHD member");
      members.push({ name: bytes.toString("utf16le", start, pos), field, offset, size });
      pos += 2;
    }
    if (pos !== end) throw new RangeError("Invalid AdvHD index length");
    return { members, end };
  }
  const magic = bytes.toString("latin1", 0, 4);
  if (type === "CATSYSTEM2") {
    if (magic !== "KIF\0") throw new Error("Invalid CatSystem2 archive signature");
    const count = word(4);
    if (bytes.toString("ascii", 8, 20) === "__key__.dat\0") {
      const end = 8 + count * 72;
      if (!count || end > bytes.length) throw new Error("Invalid encrypted KIF directory");
      const cipher = kif_cipher(word(76));
      const members: Member[] = [];
      for (let slot = 1; slot < count; slot++) {
        const field = 72 + slot * 72;
        const pair = Buffer.from(bytes.subarray(field, field + 8));
        pair.writeUInt32LE((word(field) + slot) >>> 0);
        const plain = cipher(pair);
        const offset = plain.readUInt32LE(),
          size = plain.readUInt32LE(4);
        if (offset < end || offset + size > length) throw new Error("Invalid encrypted KIF member");
        members.push({ name: "scene-" + slot + ".cst", field, offset, size });
      }
      return { end, members, cipher };
    }
    const decoder = new TextDecoder("shift_jis");
    for (const width of [32, 64]) {
      const end = 8 + count * (width + 8);
      if (end > bytes.length || end > length) continue;
      const members: Member[] = [];
      for (let at = 8; at < end; at += width + 8) {
        const raw = bytes.subarray(at, at + width);
        const nul = raw.indexOf(0);
        const name = decoder.decode(nul < 0 ? raw : raw.subarray(0, nul));
        const entry = member(name, at + width);
        if (!name || entry.offset < end || entry.offset + entry.size > length) break;
        members.push(entry);
      }
      if (members.length === count) return { end, members };
    }
    throw new Error("Invalid CatSystem2 archive directory");
  }
  const version = magic.slice(0, 3);
  if (!["pf2", "pf6", "pf8"].includes(version))
    throw new Error("Unsupported Artemis archive signature");
  const end = 7 + word(3);
  if (end > length || end > bytes.length) throw new Error("Invalid Artemis archive directory size");
  const pf2 = version === "pf2";
  const count = word(pf2 ? 11 : 7);
  const decoder = new TextDecoder(pf2 ? "shift_jis" : "utf-8");
  const members: Member[] = [];
  let at = pf2 ? 15 : 11;
  for (let i = 0; i < count; i++) {
    const size = word(at);
    const field = at + 4 + size + (pf2 ? 12 : 4);
    if (!size || field + 8 > end) throw new Error("Invalid Artemis member directory");
    const entry = member(decoder.decode(bytes.subarray(at + 4, at + 4 + size)), field);
    if (entry.offset < end || entry.offset + entry.size > length)
      throw new Error("Invalid Artemis member range");
    members.push(entry);
    at = field + 8;
  }
  return { end, members, ...(version === "pf8" && { key: index_key(bytes, end) }) };
}

function index_key(bytes: Buffer, end: number) {
  return createHash("sha1").update(bytes.subarray(7, end)).digest();
}
function transform(data: Buffer, key?: Buffer) {
  if (!key) return data;
  const result = Buffer.from(data);
  for (let i = 0; i < result.length; i++) result[i] = result[i]! ^ key[i % key.length]!;
  return result;
}
function is_script(member: { name: string }, type: SceneType) {
  if (type === "KIRIKIRI") return xp3_script(member.name);
  if (type === "ADVHD") return /\.ws2$/iu.test(member.name);
  if (type === "CATSYSTEM2") return /\.cst$/iu.test(member.name);
  return (
    /\.(?:ast|asb|artemis\.txt)$/iu.test(member.name) ||
    /(?:^|[\\/])(?:script|scripts|scenario)[\\/].*\.txt$/iu.test(member.name)
  );
}

/** Inspect the directory and, for encrypted KIF names, eight bytes per member. */
export async function contains_scene_scripts(
  file: string,
  fs: NativeFs,
  type: SceneType,
  signal?: AbortSignal,
) {
  if (type === "KIRIKIRI") return contains_xp3(file, fs, signal);
  const head = fs.read_prefix(file, 20);
  const length = fs.stat(file).size;
  if (type === "ADVHD") {
    // ARC is shared by unrelated engines. Require a complete WillPlus directory.
    if (head.length < 8) return false;
    const end = 8 + head.readUInt32LE(4);
    if (end > length || end > 64 * 1024 * 1024 || head.readUInt32LE(0) > (end - 8) / 12)
      return false;
    const data = fs.read_prefix(file, end);
    try {
      return directory(data, length, type).members.some((m) => is_script(m, type));
    } catch (error) {
      if (error instanceof RangeError) return false;
      throw error;
    }
  }
  if (type === "CATSYSTEM2" && head.toString("latin1", 0, 4) !== "KIF\0") return false;
  if (type === "ARTEMIS" && !/^pf[268]/u.test(head.toString("latin1", 0, 3))) return false;
  const size = type === "ARTEMIS" ? 7 + head.readUInt32LE(3) : 8 + head.readUInt32LE(4) * 72;
  const index = directory(fs.read_prefix(file, Math.min(size, length)), length, type);
  if (index.cipher) {
    const handle = await fs.open_file(file, "r");
    const prefix = Buffer.alloc(8);
    try {
      for (const member of index.members) {
        signal?.throwIfAborted();
        if (member.size < 8) continue;
        const { bytesRead } = await handle.read(prefix, 0, 8, member.offset);
        if (bytesRead === 8 && index.cipher(prefix).toString("latin1") === "CatScene") return true;
      }
      return false;
    } finally {
      await handle.close();
    }
  }
  return index.members.some((member) => is_script(member, type));
}

/** Archive paths are labels only. All codec I/O uses private scratch filenames. */
export async function convert_archive(
  type: SceneType,
  bytes: Uint8Array,
  file: string,
  items?: readonly Item[],
  signal?: AbortSignal,
  skipped?: string[],
) {
  const source = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (type === "KIRIKIRI") {
    const archive = await open_xp3(source);
    const { rows, changes } = await translate_members(
      archive.members,
      archive.extract,
      type,
      file,
      items,
      signal,
      skipped,
    );
    if (!changes.size) return { items: rows, bytes, changed: false };
    const output = archive.rebuild(changes);
    // Reuse project settings without embedding private metadata in the game archive.
    const verified = await open_xp3(output, archive.saved);
    if (verified.members.length !== archive.members.length)
      throw new Error("XP3 directory changed: " + file);
    for (const [i, member] of archive.members.entries()) {
      signal?.throwIfAborted();
      const entry = verified.members[i]!;
      const expected = changes.get(member);
      if (
        entry.name !== member.name ||
        !(expected ? verified.extract(entry).equals(expected) : entry.raw.equals(member.raw))
      )
        throw new Error("XP3 verification failed: " + file + " / " + member.name);
    }
    return { items: rows, bytes: output, changed: true };
  }
  const index = directory(source, source.length, type);
  const { rows, changes } = await translate_members(
    index.members,
    (member) => {
      const raw = source.subarray(member.offset, member.offset + member.size);
      if (
        index.cipher &&
        (raw.length < 8 || index.cipher(raw.subarray(0, 8)).toString("latin1") !== "CatScene")
      )
        return undefined;
      return index.cipher ? index.cipher(raw) : transform(raw, index.key);
    },
    type,
    file,
    items,
    signal,
    skipped,
  );
  if (!changes.size) return { items: rows, bytes, changed: false };
  // Keep directory records, unknown fields, padding and trailer intact. Physical and directory order may differ.
  const header = Buffer.from(source.subarray(0, index.end));
  const members = [...index.members].sort((a, b) => a.offset - b.offset || a.size - b.size);
  let cursor = index.end,
    next = index.end;
  for (const m of members) {
    if (m.offset < cursor) throw new Error("Overlapping archive members: " + file);
    next += m.offset - cursor;
    const size = changes.get(m)?.length ?? m.size;
    if (type === "ADVHD") {
      header.writeUInt32LE(size, m.field);
      header.writeUInt32LE(next - index.end, m.field + 4);
    } else {
      header.writeUInt32LE(next, m.field);
      header.writeUInt32LE(size, m.field + 4);
    }
    if (index.cipher) {
      const slot = (m.field - 72) / 72;
      const pair = index.cipher(header.subarray(m.field, m.field + 8), true);
      pair.writeUInt32LE((pair.readUInt32LE() - slot) >>> 0);
      pair.copy(header, m.field);
    }
    next += size;
    cursor = m.offset + m.size;
  }
  const key = index.key && index_key(header, index.end);
  const output = Buffer.allocUnsafe(next + source.length - cursor);
  header.copy(output);
  cursor = index.end;
  let write = index.end;
  for (const m of members) {
    write += source.copy(output, write, cursor, m.offset);
    const replacement = changes.get(m);
    const raw = source.subarray(m.offset, m.offset + m.size);
    const content = replacement ?? raw;
    if (key && index.key) {
      // Changing the pf8 directory changes the key even for unchanged audio and images.
      for (let i = 0; i < content.length; i++)
        output[write + i] =
          content[i]! ^ key[i % key.length]! ^ (replacement ? 0 : index.key[i % index.key.length]!);
    } else if (index.cipher && replacement) index.cipher(replacement, true).copy(output, write);
    else content.copy(output, write);
    write += content.length;
    cursor = m.offset + m.size;
  }
  source.copy(output, write, cursor);
  const verified = directory(output, output.length, type);
  if (verified.members.length !== index.members.length)
    throw new Error("Archive directory changed: " + file);
  for (const [i, member] of index.members.entries()) {
    signal?.throwIfAborted();
    const entry = verified.members[i]!;
    const expected = changes.get(member);
    const raw = output.subarray(entry.offset, entry.offset + entry.size);
    if (entry.name !== member.name || entry.size !== (expected?.length ?? member.size))
      throw new Error("Archive entry changed: " + file + " / " + member.name);
    if (expected) {
      const decoded = verified.cipher ? verified.cipher(raw) : transform(raw, verified.key);
      if (!decoded.equals(expected))
        throw new Error("Script verification failed: " + file + " / " + member.name);
    } else if (index.key && verified.key) {
      // Verify re-keyed media in place to avoid allocating a second copy of large assets.
      for (let j = 0; j < raw.length; j++)
        if (
          (raw[j]! ^ verified.key[j % verified.key.length]!) !==
          (source[member.offset + j]! ^ index.key[j % index.key.length]!)
        )
          throw new Error("PF8 asset verification failed: " + file + " / " + member.name);
    } else if (!raw.equals(source.subarray(member.offset, member.offset + member.size)))
      throw new Error("Asset verification failed: " + file + " / " + member.name);
  }
  return { items: rows, bytes: output, changed: true };
}

async function translate_members<T extends { name: string }>(
  members: T[],
  extract: (member: T) => Buffer | undefined,
  type: SceneType,
  file: string,
  items?: readonly Item[],
  signal?: AbortSignal,
  skipped?: string[],
) {
  const rows: Item[] = [];
  const changes = new Map<T, Buffer>();
  const groups = new Map<number, Item[]>();
  for (const item of items ?? []) {
    const location = item.extra_field;
    if (
      !is_json_record(location) ||
      typeof location.member !== "number" ||
      typeof location.line !== "number" ||
      members[location.member]?.name !== item.tag
    )
      throw new Error("Archive member location changed: " + file);
    const group = groups.get(location.member) ?? [];
    group.push({ ...item, row: location.line });
    groups.set(location.member, group);
  }
  for (const [id, member] of members.entries()) {
    signal?.throwIfAborted();
    if (!is_script(member, type) || (items && !groups.has(id))) continue;
    const data = extract(member);
    if (!data) {
      skipped?.push(member.name);
      continue;
    }
    const scene = await convert_scene(type, data, member.name, groups.get(id), signal);
    if (!scene.items.length) skipped?.push(member.name);
    groups.delete(id);
    if (!items)
      for (const item of scene.items)
        rows.push({
          ...item,
          row: rows.length,
          file_path: file,
          tag: member.name,
          extra_field: {
            ...(is_json_record(item.extra_field) ? item.extra_field : {}),
            member: id,
            line: item.row,
          },
        });
    if (scene.bytes !== data) changes.set(member, Buffer.from(scene.bytes));
  }
  if (groups.size) throw new Error("Archive row targets a non-script member: " + file);
  return { rows, changes };
}
