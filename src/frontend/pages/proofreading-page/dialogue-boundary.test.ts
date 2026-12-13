import { it, expect } from "vitest";
import {
  initialBoundary,
  projectPoint,
  dragRegion,
  rescale,
  parsePreference,
  preferenceKey,
} from "./dialogue-boundary";
it("maps scaled pointer input into the original game resolution and draws in reverse", () => {
  const { frame, region } = initialBoundary();
  const point = projectPoint(
    { x: 420, y: 230 },
    { left: 100, top: 50, width: 640, height: 360 },
    frame,
  );
  expect(point).toEqual({ x: 640, y: 360 });
  expect(
    dragRegion({ action: "draw", start: point, original: region }, { x: 40, y: 100 }, frame),
  ).toEqual({ x: 40, y: 100, width: 600, height: 260 });
});
it("keeps moves and resizes inside the image, including at the lower right edge", () => {
  const { frame, region } = initialBoundary();
  const start = { x: 0, y: 0 };
  const edge = { x: 1280, y: 720 };
  const original = dragRegion({ action: "move", original: region, start }, edge, frame);
  expect(original).toEqual({ x: 320, y: 540, width: 960, height: 180 });
  expect(dragRegion({ action: "resize", original, start }, edge, frame)).toEqual(original);
});
it("scales text and margins with a replacement reference image", () => {
  const value = rescale(initialBoundary(), { width: 1920, height: 1080 });
  expect(value).toMatchObject({
    region: { x: 240, width: 1440, height: 270 },
    font: 48,
    leading: 72,
  });
  expect(parsePreference(JSON.stringify(value))).toEqual(value);
  expect(parsePreference(JSON.stringify({ ...value, leading: 0 }))).toBeNull();
  expect(
    parsePreference(JSON.stringify({ ...value, region: { ...value.region, x: 1000 } })),
  ).toBeNull();
  expect(parsePreference("{")).toBeNull();
  expect(parsePreference(JSON.stringify("off"))).toBe("off");
});
it("isolates settings by project and engine", () => {
  expect(preferenceKey("one", "ADVHD")).not.toBe(preferenceKey("one", "SIGLUS"));
  expect(preferenceKey("one", "ADVHD")).not.toBe(preferenceKey("two", "ADVHD"));
});
