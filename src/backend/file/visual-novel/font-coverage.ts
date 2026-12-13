// Read Unicode mappings directly. A platform fallback font would hide missing glyphs.
export function font_coverage(font: Buffer) {
  function slice(data: Buffer, offset: number, size: number) {
    if (offset + size > data.length) throw new Error("Truncated font table");
    return data.subarray(offset, offset + size);
  }
  if (![0x00010000, 0x4f54544f, 0x74727565].includes(font.readUInt32BE(0)))
    throw new Error("Expected a TrueType or OpenType font");
  const tables: ((code: number) => boolean)[] = [];
  for (let i = 0; i < font.readUInt16BE(4); i++) {
    const entry = slice(font, 12 + i * 16, 16);
    if (entry.toString("ascii", 0, 4) !== "cmap") continue;
    const cmap = slice(font, entry.readUInt32BE(8), entry.readUInt32BE(12));
    for (let j = 0; j < cmap.readUInt16BE(2); j++) {
      const sub = slice(cmap, 4 + j * 8, 8);
      const platform = sub.readUInt16BE(),
        encoding = sub.readUInt16BE(2);
      if (platform !== 0 && !(platform === 3 && [1, 10].includes(encoding))) continue;
      const start = sub.readUInt32BE(4);
      const format = cmap.readUInt16BE(start);
      if (format === 12 || format === 13) {
        const table = slice(cmap, start, cmap.readUInt32BE(start + 4));
        const groups = table.readUInt32BE(12);
        slice(table, 16, groups * 12);
        tables.push((code) => {
          let lo = 0,
            hi = groups;
          while (lo < hi) {
            const mid = Math.floor((lo + hi) / 2),
              at = 16 + mid * 12;
            const first = table.readUInt32BE(at);
            if (code < first) hi = mid;
            else if (code > table.readUInt32BE(at + 4)) lo = mid + 1;
            else return table.readUInt32BE(at + 8) + (format === 12 ? code - first : 0) > 0;
          }
          return false;
        });
      } else if (format === 4) {
        const table = slice(cmap, start, cmap.readUInt16BE(start + 2));
        const size = table.readUInt16BE(6);
        if (!size || size % 2) throw new Error("Invalid font segments");
        slice(table, 14, 4 * size + 2);
        tables.push((code) => {
          if (code >= 65535) return false;
          let lo = 0,
            hi = size / 2;
          while (lo < hi) {
            const mid = Math.floor((lo + hi) / 2);
            if (table.readUInt16BE(14 + mid * 2) < code) lo = mid + 1;
            else hi = mid;
          }
          if (lo === size / 2) return false;
          const at = 16 + size + lo * 2,
            first = table.readUInt16BE(at);
          if (code < first) return false;
          const delta = table.readInt16BE(at + size);
          const offset = at + 2 * size,
            range = table.readUInt16BE(offset);
          const glyph = range ? table.readUInt16BE(offset + range + 2 * (code - first)) : code;
          return (!range || glyph !== 0) && ((glyph + delta) & 65535) !== 0;
        });
      }
    }
    break;
  }
  if (!tables.length) throw new Error("No supported Unicode font mapping");
  return (code: number) => tables.some((test) => test(code));
}
