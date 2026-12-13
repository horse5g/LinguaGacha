import path from "node:path";
import { xp3Profiles } from "./xp3-profiles";
import { deflateSync, inflateSync } from "node:zlib";
import type { NativeFs } from "../../../native/native-fs";

const signature = Buffer.from("5850330d0a200a1a8b6701", "hex");
const maxIndex = 128 * 1024 * 1024;
const maxScript = 128 * 1024 * 1024;
function size(b: Buffer, at: number) {
  const n = Number(b.readBigUInt64LE(at));
  if (!Number.isSafeInteger(n)) throw new Error("Invalid XP3 size");
  return n;
}
function chunks(data: Buffer) {
  const parts: { id: string; body: Buffer; raw: Buffer }[] = [];
  for (let pos = 0; pos < data.length;) {
    const end = pos + 12 + size(data, pos + 4);
    if (end > data.length) throw new Error("Truncated XP3 chunk");
    parts.push({
      id: data.toString("latin1", pos, pos + 4),
      body: data.subarray(pos + 12, end),
      raw: data.subarray(pos, end),
    });
    pos = end;
  }
  return parts;
}
function decode(data: Buffer, flag: number, length: number) {
  if (flag !== 0 && flag !== 1) throw new Error("Unsupported XP3 compression");
  const result = flag ? inflateSync(data, { maxOutputLength: Math.max(1, length) }) : data;
  if (result.length !== length) throw new Error("XP3 length mismatch");
  return result;
}
async function index(read: (at: number, length: number) => Promise<Buffer>) {
  const header = await read(0, 19);
  if (!header.subarray(0, 11).equals(signature)) throw new Error("Invalid XP3 signature");
  let at = size(header, 11);
  const files = [];
  let total = 0;
  // KiriKiri Z can start with an empty continuation record pointing to the real index.
  for (let page = 0; page < 256; page++) {
    const head = await read(at, 9);
    const flags = head[0]!,
      packed = size(head, 1);
    at += 9;
    const length = flags & 1 ? size(await read(at, 8), 0) : packed;
    if (flags & 1) at += 8;
    total += Math.max(length, packed);
    if (total > maxIndex) throw new Error("XP3 directory too large");
    const data = decode(await read(at, packed), flags & 127, length);
    for (const chunk of chunks(data)) {
      if (chunk.id !== "File") throw new Error("Unsupported custom XP3 directory");
      const fields = chunks(chunk.body);
      const info = fields.find((f) => f.id === "info")?.body;
      if (!info || info.length < 22 || info.length < 22 + info.readUInt16LE(20) * 2)
        throw new Error("Invalid XP3 file information");
      const name = info.toString("utf16le", 22, 22 + info.readUInt16LE(20) * 2);
      files.push({ name, fields, info, raw: chunk.raw });
    }
    if (!(flags & 128)) return files;
    at = size(await read(at + packed, 8), 0);
  }
  throw new Error("Invalid XP3 index chain");
}
type Entry = Awaited<ReturnType<typeof index>>[number];
export function xp3_script(name: string) {
  return /\.(ks|scn)$/iu.test(name);
}
export async function contains_xp3(file: string, fs: NativeFs, signal?: AbortSignal) {
  if (!fs.read_prefix(file, 11).equals(signature)) return false;
  const handle = await fs.open_file(file, "r");
  try {
    const files = await index(async (at, length) => {
      signal?.throwIfAborted();
      const data = Buffer.alloc(length);
      if ((await handle.read(data, 0, length, at)).bytesRead !== length)
        throw new Error("Truncated XP3 index");
      return data;
    });
    return files.some((f) => xp3_script(f.name));
  } finally {
    await handle.close();
  }
}
function adler32(data: Buffer, xor = 0) {
  let a = 1,
    b = 0;
  for (const byte of data) {
    a = (a + (byte ^ xor)) % 65521;
    b = (b + a) % 65521;
  }
  return (b * 65536 + a) >>> 0;
}
function chunk(id: string, body: Buffer) {
  const head = Buffer.alloc(12);
  head.write(id);
  head.writeBigUInt64LE(BigInt(body.length), 4);
  return Buffer.concat([head, body]);
}
// XP3's protected bit does not identify the filter. HashCrypt and fixed XOR
// can decrypt the same original bytes but require different keys after editing.
// Adler's two sums are linear in each input bit. Screen all 256 constant
// masks in one pass, including scripts without a BOM or recognizable magic.
function fixed_masks(data: Buffer, expected: number) {
  const sums = new Float64Array(8);
  const weighted = new Float64Array(8);
  const modulus = 65521;
  let a = 1,
    b = 0;
  for (const [i, byte] of data.entries()) {
    a = (a + byte) % modulus;
    b = (b + a) % modulus;
    for (let bit = 0; bit < 8; bit++) {
      const delta = byte & (1 << bit) ? -1 : 1;
      sums[bit] = sums[bit]! + delta;
      weighted[bit] = weighted[bit]! + delta * (data.length - i);
      if ((i & 65535) === 65535) weighted[bit] = weighted[bit]! % modulus;
    }
  }
  const masks: number[] = [];
  // Zero is a no-op and would also match every FateCrypt ciphertext checksum.
  for (let key = 1; key < 256; key++) {
    let x = a,
      y = b;
    for (let bit = 0; bit < 8; bit++)
      if (key & (1 << bit)) {
        x += sums[bit]! * (1 << bit);
        y += (weighted[bit]! % modulus) * (1 << bit);
      }
    if ((x - (expected & 65535)) % modulus === 0 && (y - (expected >>> 16)) % modulus === 0)
      masks.push(key);
  }
  return masks;
}
type Filter = "hash" | "fate" | "adler-le" | number;
function protected_filter(): Filter {
  const setting = process.env.LG_XP3_CIPHER?.trim().toLowerCase();
  if (setting === "hash" || setting === "fate" || setting === "adler-le") return setting;
  if (setting && /^xor:[0-9a-f]{2}$/u.test(setting)) return Number.parseInt(setting.slice(4), 16);
  throw new Error(
    "Protected XP3 script requires LG_XP3_CIPHER set to hash, fate, adler-le or xor:HH",
  );
}
function apply_filter(data: Buffer, filter: Filter, checksum: number) {
  if (filter === "adler-le") {
    const output = Buffer.allocUnsafe(data.length);
    for (let i = 0; i < data.length; i++) output[i] = data[i]! ^ (checksum >>> (8 * (i % 4)));
    return output;
  }
  const key = filter === "hash" ? checksum & 255 : filter === "fate" ? 0x36 : filter;
  const output = Buffer.allocUnsafe(data.length);
  for (let i = 0; i < data.length; i++) output[i] = data[i]! ^ key;
  if (filter === "fate") {
    if (output.length > 0x13) output[0x13] = output[0x13]! ^ 1;
    if (output.length > 0x2ea29) output[0x2ea29] = output[0x2ea29]! ^ 3;
  }
  return output;
}
const preparedMagic = Buffer.from("LinguaGacha:XP3:1\0");
export function original_xp3(bytes: Buffer) {
  return bytes.subarray(0, preparedMagic.length).equals(preparedMagic)
    ? bytes.subarray(preparedMagic.length + 2)
    : bytes;
}
function encode_filter(filter: Filter) {
  const code = Buffer.alloc(2);
  code.writeUInt16LE(
    filter === "hash" ? 256 : filter === "fate" ? 257 : filter === "adler-le" ? 258 : filter,
  );
  return code;
}

function game_filters(file: string, root: string, fs: NativeFs) {
  const result = new Set<Filter>();
  const relative = path.relative(root, file);
  if (path.isAbsolute(relative) || relative === ".." || relative.startsWith(".." + path.sep))
    throw new Error("XP3 outside selected game folder");
  for (let dir = path.dirname(file); ; dir = path.dirname(dir)) {
    for (const entry of fs.read_dirents(dir)) {
      const profile = xp3Profiles.get(entry.name.toLowerCase());
      if (profile !== undefined && entry.isFile()) result.add(profile);
    }
    if (!path.relative(root, dir) || path.dirname(dir) === dir) break;
  }
  return result;
}

function recognized_header(data: Buffer, name: string) {
  if (/\.scn$/iu.test(name)) return ["PSB\0", "mdf\0"].includes(data.toString("latin1", 0, 4));
  return (
    data.length >= 5 &&
    ((data[0] === 0xfe && data[1] === 0xfe && data[2]! <= 2 && data.readUInt16LE(3) === 0xfeff) ||
      data.readUInt16LE(0) === 0xfeff ||
      data.readUInt16LE(0) === 0xfffe ||
      data.readUIntBE(0, 3) === 0xefbbbf)
  );
}

// A single HashCrypt entry is indistinguishable from fixed XOR with the same byte.
// Require a unique compatible filter across samples before committing to a writer.
export async function prepare_xp3(
  source: Buffer,
  file: string,
  root: string,
  fs: NativeFs,
  signal?: AbortSignal,
) {
  const archive = await open_xp3(source);
  const scripts = archive.members.filter(
    (entry) => xp3_script(entry.name) && entry.info.readUInt32LE(0) === 0x80000000,
  );
  if (!scripts.length) return source;
  const override = process.env.LG_XP3_CIPHER?.trim();
  const known = override
    ? new Set([protected_filter()])
    : game_filters(path.resolve(file), path.resolve(root), fs);
  let candidates: Set<Filter> | undefined;
  for (const entry of scripts) {
    signal?.throwIfAborted();
    const { data, checksum } = archive.read_entry(entry);
    const expected = checksum!.readUInt32LE();
    if (!data.length) continue;
    if (!candidates) {
      candidates = known.size ? known : new Set<Filter>(["hash", "fate", "adler-le"]);
      if (!known.size) {
        for (const mask of fixed_masks(data, expected)) candidates.add(mask);
      }
    }
    for (const filter of candidates) {
      if (filter === "fate") {
        if (
          adler32(data) !== expected ||
          (!override &&
            !recognized_header(apply_filter(data.subarray(0, 5), filter, expected), entry.name))
        )
          candidates.delete(filter);
        continue;
      }
      if (filter === "adler-le") {
        if (adler32(apply_filter(data, filter, expected)) !== expected) candidates.delete(filter);
        continue;
      }
      if (adler32(data, filter === "hash" ? expected & 255 : filter) !== expected)
        candidates.delete(filter);
    }
    if (!candidates.size)
      throw new Error("XP3 filter mismatch or damaged script. Check LG_XP3_CIPHER: " + entry.name);
  }
  if (candidates?.size !== 1)
    throw new Error("Ambiguous XP3 filter. Set LG_XP3_CIPHER to hash, fate, adler-le or xor:HH");
  const [filter] = candidates;
  return Buffer.concat([preparedMagic, encode_filter(filter!), source]);
}

export async function open_xp3(source: Buffer, saved?: Filter) {
  if (source.subarray(0, preparedMagic.length).equals(preparedMagic)) {
    const code = source.readUInt16LE(preparedMagic.length);
    if (code > 258) throw new Error("Invalid saved XP3 filter");
    saved = code === 256 ? "hash" : code === 257 ? "fate" : code === 258 ? "adler-le" : code;
    source = source.subarray(preparedMagic.length + 2);
  }
  function read(at: number, length: number) {
    if (at + length > source.length) throw new Error("Truncated XP3 data");
    return source.subarray(at, at + length);
  }
  const members = await index(async (at, length) => read(at, length));
  const filters = new Map<Entry, Filter>();
  function read_entry(entry: Entry) {
    const seg = entry.fields.find((f) => f.id === "segm")?.body;
    const flags = entry.info.readUInt32LE(0);
    if (!seg || seg.length % 28 || (flags !== 0 && flags !== 0x80000000))
      throw new Error("Unsupported protected or malformed XP3 script: " + entry.name);
    const parts: Buffer[] = [];
    let total = 0;
    for (let i = 0; i < seg.length; i += 28) {
      const length = size(seg, i + 12);
      total += length;
      if (total > maxScript) throw new Error("XP3 script too large");
      parts.push(decode(read(size(seg, i + 4), size(seg, i + 20)), seg.readUInt32LE(i), length));
    }
    const data = Buffer.concat(parts);
    const checksum = entry.fields.find((f) => f.id === "adlr")?.body;
    if (size(entry.info, 4) !== total) throw new Error("Invalid XP3 script size: " + entry.name);
    if (flags && checksum?.length !== 4)
      throw new Error("Missing protected XP3 checksum: " + entry.name);
    return { data, checksum, flags };
  }
  function extract(entry: Entry) {
    const { data, checksum, flags } = read_entry(entry);
    if (!flags) {
      if (checksum && checksum.readUInt32LE() !== adler32(data))
        throw new Error("Protected or damaged XP3 script: " + entry.name);
      return data;
    }
    if (checksum?.length !== 4) throw new Error("Missing protected XP3 checksum: " + entry.name);
    const filter = saved ?? protected_filter();
    const expected = checksum.readUInt32LE();
    const plain = apply_filter(data, filter, expected);
    // FateCrypt stores the checksum of the filtered stream.
    if (adler32(filter === "fate" ? data : plain) !== expected)
      throw new Error("XP3 filter mismatch or damaged script: " + entry.name);
    filters.set(entry, filter);
    return plain;
  }
  function rebuild(changes: Map<Entry, Buffer>) {
    // Append replacements so shared segments and non-script assets retain their original offsets.
    let offset = source.length;
    const payloads: Buffer[] = [];
    const entries = members.map((entry) => {
      const data = changes.get(entry);
      if (!data) return entry.raw;
      const info = Buffer.from(entry.info),
        seg = Buffer.alloc(28),
        sum = Buffer.alloc(4);
      const filter = filters.get(entry);
      const hash = adler32(data);
      const filtered = filter === undefined ? data : apply_filter(data, filter, hash);
      sum.writeUInt32LE(filter === "fate" ? adler32(filtered) : hash);
      const compress = entry.fields.find((f) => f.id === "segm")!.body.readUInt32LE() === 1;
      const payload = compress ? deflateSync(filtered) : filtered;
      seg.writeUInt32LE(compress ? 1 : 0);
      seg.writeBigUInt64LE(BigInt(offset), 4);
      info.writeBigUInt64LE(BigInt(data.length), 4);
      info.writeBigUInt64LE(BigInt(payload.length), 12);
      seg.writeBigUInt64LE(BigInt(data.length), 12);
      seg.writeBigUInt64LE(BigInt(payload.length), 20);
      payloads.push(payload);
      offset += payload.length;
      return chunk(
        "File",
        Buffer.concat(
          entry.fields.map((f) => {
            if (f.id === "info") return chunk(f.id, info);
            if (f.id === "segm") return chunk(f.id, seg);
            if (f.id === "adlr") return chunk(f.id, sum);
            return f.raw;
          }),
        ),
      );
    });
    const directory = Buffer.concat(entries);
    const header = Buffer.alloc(9);
    header.writeBigUInt64LE(BigInt(directory.length), 1);
    const output = Buffer.concat([source, ...payloads, header, directory]);
    // Flatten continuation pages so readers that only follow the first pointer see the new directory.
    output.writeBigUInt64LE(BigInt(offset), 11);
    return output;
  }
  return { members, extract, rebuild, read_entry, saved };
}
