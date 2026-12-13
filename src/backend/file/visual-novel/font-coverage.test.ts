import { it, expect } from "vitest";
import { font_coverage } from "./font-coverage";

function font(format: number) {
  const f = Buffer.alloc(80);
  f.writeUInt32BE(65536);
  f.writeUInt16BE(1, 4);
  f.write("cmap", 12);
  f.writeUInt32BE(28, 20);
  f.writeUInt32BE(52, 24);
  f.writeUInt16BE(1, 30);
  f.writeUInt32BE(12, 36);
  f.writeUInt16BE(format, 40);
  return f;
}
it("checks supplementary Unicode characters and missing glyphs", () => {
  const f = font(12);
  f.writeUInt32BE(28, 44);
  f.writeUInt32BE(1, 52);
  f.writeUInt32BE(0x1f600, 56);
  f.writeUInt32BE(0x1f601, 60);
  f.writeUInt32BE(0, 64);
  const covers = font_coverage(f);
  expect(covers(0x1f600)).toBe(false);
  expect(covers(0x1f601)).toBe(true);
  expect(covers(65)).toBe(false);
  expect(() => font_coverage(f.subarray(0, 49))).toThrow();
});
it("applies format 4 deltas and glyph array offsets", () => {
  const f = font(4);
  f.writeUInt16BE(30, 42);
  f.writeUInt16BE(2, 46);
  f.writeUInt16BE(66, 54);
  f.writeUInt16BE(65, 58);
  f.writeInt16BE(-65, 60);
  expect(font_coverage(f)(65)).toBe(false);
  expect(font_coverage(f)(66)).toBe(true);
  f.writeUInt16BE(2, 62);
  f.writeUInt16BE(72, 64);
  expect(font_coverage(f)(65)).toBe(true);
  expect(font_coverage(f)(66)).toBe(false);
});
