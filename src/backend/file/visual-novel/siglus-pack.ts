const packHeaderSize = 92;

/** Scene.pck and Godot share the extension. Require the standard Siglus header and matching scene counts. */
export function is_siglus_header(bytes: Buffer): boolean {
  return (
    bytes.length >= packHeaderSize &&
    bytes.readUInt32LE(0) === packHeaderSize &&
    [56, 64, 72].every((offset) => bytes.readUInt32LE(offset) === bytes.readUInt32LE(80))
  );
}

export function scene_directory(bytes: Buffer) {
  if (!is_siglus_header(bytes)) throw new Error("Invalid Siglus scene header");
  const count = bytes.readUInt32LE(80);
  const index = bytes.readUInt32LE(68);
  const data = bytes.readUInt32LE(76);
  const names = bytes.readUInt32LE(60);
  const nameIndex = bytes.readUInt32LE(52);
  if (
    index < packHeaderSize ||
    index + count * 8 > data ||
    data > bytes.length ||
    nameIndex < packHeaderSize ||
    nameIndex + count * 8 > names ||
    names > index
  )
    throw new Error("Invalid Siglus scene table");
  let previousEnd = data;
  const scenes = Array.from({ length: count }, (_, i) => {
    const entry = index + i * 8;
    const start = data + bytes.readUInt32LE(entry);
    const end = start + bytes.readUInt32LE(entry + 4);
    const nameStart = names + 2 * bytes.readUInt32LE(nameIndex + i * 8);
    const nameEnd = nameStart + 2 * bytes.readUInt32LE(nameIndex + i * 8 + 4);
    if (start < previousEnd || end > bytes.length || nameEnd > index)
      throw new Error("Invalid Siglus scene range");
    previousEnd = end;
    return {
      start,
      end,
      entry,
      name: bytes.toString("utf16le", nameStart, nameEnd),
      dat: i + ".dat",
    };
  });
  return { scenes, data };
}
