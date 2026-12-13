import type { DialogueTextbox } from "@shared/proofreading/proofreading-types";

export type Frame = { width: number; height: number };
export type Point = { x: number; y: number };
export type Region = Point & Frame;
export type Boundary = { frame: Frame; region: Region; font: number; leading: number };
export type Preference = Boundary | "off" | null;
export type Drag = { start: Point; original: Region; action: "draw" | "move" | "resize" };
export const defaultFrame: Frame = { width: 1280, height: 720 };
export const maxDimension = 16384;
export const maxFont = 512;
export const minSize = 16;

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function patchRegion(box: DialogueTextbox) {
  const leading = box.font_size * 1.5;
  return {
    width: box.width,
    height: Math.round(box.lines * leading),
    font: box.font_size,
    leading,
  };
}

export function initialBoundary(box?: DialogueTextbox): Boundary {
  const patch = box && patchRegion(box);
  const width = patch?.width ?? 960;
  const height = Math.min(patch?.height ?? 180, maxDimension);
  const frame = {
    width: Math.max(defaultFrame.width, width),
    height: Math.max(defaultFrame.height, height),
  };
  return {
    frame,
    region: bounded(
      {
        x: Math.floor((frame.width - width) / 2),
        y: Math.max(0, frame.height - height - 56),
        width,
        height,
      },
      frame,
    ),
    font: patch?.font ?? 32,
    leading: Math.round(patch?.leading ?? 48),
  };
}

// Geometry is always in source pixels. Viewport scaling only affects drawing and pointer input.
export function bounded(region: Region, frame: Frame): Region {
  const width = clamp(region.width, minSize, frame.width),
    height = clamp(region.height, minSize, frame.height);
  return {
    width,
    height,
    x: clamp(region.x, 0, frame.width - width),
    y: clamp(region.y, 0, frame.height - height),
  };
}

export function projectPoint(
  client: Point,
  rect: { left: number; top: number; width: number; height: number },
  frame: Frame,
): Point {
  return {
    x: clamp(((client.x - rect.left) * frame.width) / rect.width, 0, frame.width),
    y: clamp(((client.y - rect.top) * frame.height) / rect.height, 0, frame.height),
  };
}

export function dragRegion({ start, original, action }: Drag, end: Point, frame: Frame) {
  const dx = end.x - start.x,
    dy = end.y - start.y;
  if (action === "move")
    return bounded({ ...original, x: original.x + dx, y: original.y + dy }, frame);
  if (action === "resize")
    return {
      ...original,
      width: clamp(original.width + dx, minSize, frame.width - original.x),
      height: clamp(original.height + dy, minSize, frame.height - original.y),
    };
  return bounded(
    {
      x: Math.min(start.x, end.x),
      y: Math.min(start.y, end.y),
      width: Math.abs(dx),
      height: Math.abs(dy),
    },
    frame,
  );
}

export function rescale(value: Boundary, frame: Frame): Boundary {
  const sx = frame.width / value.frame.width,
    sy = frame.height / value.frame.height;
  const { region: r } = value;
  return {
    frame,
    region: bounded(
      { x: r.x * sx, y: r.y * sy, width: r.width * sx, height: r.height * sy },
      frame,
    ),
    font: clamp(value.font * sy, 1, maxFont),
    leading: clamp(value.leading * sy, 1, maxFont * 2),
  };
}

export function preferenceKey(project: string, engine: string) {
  return "lg-vn-boundary-v1:" + JSON.stringify([project, engine]);
}

export function parsePreference(raw: string | null): Preference {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  } // Ignore malformed local preferences.
  if (value === "off") return value;
  if (!value || typeof value !== "object") return null;
  const { frame, region, font, leading } = value as Boundary;
  if (!frame || !region) return null;
  const valid = (v: number, min: number, max: number) =>
    Number.isInteger(v) && v >= min && v <= max;
  if (
    !valid(frame.width, minSize, maxDimension) ||
    !valid(frame.height, minSize, maxDimension) ||
    !valid(font, 1, maxFont) ||
    !valid(leading, font, maxFont * 2) ||
    !valid(region.width, minSize, frame.width) ||
    !valid(region.height, minSize, frame.height) ||
    !valid(region.x, 0, frame.width - region.width) ||
    !valid(region.y, 0, frame.height - region.height)
  )
    return null;
  return { frame, region, font, leading };
}
