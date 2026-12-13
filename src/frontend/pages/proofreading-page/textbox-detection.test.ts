import { it, expect } from "vitest";
import { detectPanel } from "./textbox-detection";
it("suggests an inset in original pixels and declines a background without a panel", () => {
  const pixels = new Uint8ClampedArray(320 * 180 * 4);
  const detect = () => detectPanel(pixels, 320, 180, { width: 1280, height: 720 });
  expect(detect()).toBeNull();
  for (let y = 110; y < 170; y++) pixels.fill(160, (y * 320 + 20) * 4, (y * 320 + 300) * 4);
  const result = detect()!;
  expect(result.x).toBeGreaterThan(80);
  expect(result.x + result.width).toBeLessThan(1200);
  expect(result.y).toBeGreaterThan(440);
  expect(result.y + result.height).toBeLessThan(680);
  expect(result.width).toBeGreaterThan(1000);
});
