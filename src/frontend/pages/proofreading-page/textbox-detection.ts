import { bounded, type Frame, type Region } from "./dialogue-boundary";

// Look for a wide, lower-screen panel. A horizontal edge must span most of
// the center of the image so character outlines and individual glyphs lose.
export function detectPanel(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  frame: Frame,
): Region | null {
  if (width < 64 || height < 48 || data.length !== width * height * 4) return null;
  const color = (x: number, y: number) => 4 * (y * width + x);
  function contrast(a: number, b: number) {
    return (
      (Math.abs(data[a]! - data[b]!) +
        Math.abs(data[a + 1]! - data[b + 1]!) +
        Math.abs(data[a + 2]! - data[b + 2]!)) /
      3
    );
  }
  const score = (y: number) => {
    let sum = 0,
      count = 0;
    for (let x = Math.floor(width * 0.2); x < width * 0.8; x += 2) {
      const d = contrast(color(x, y - 2), color(x, y + 1));
      sum += Math.min(80, d);
      count++;
    }
    return sum / count;
  };
  let top = 0,
    best = 14;
  for (let y = Math.round(height * 0.42); y < height * 0.88; y++) {
    const s = score(y);
    if (s > best) {
      top = y;
      best = s;
    }
  }
  if (!top) return null;
  let bottom = height;
  best = 12;
  for (let y = top + Math.ceil(height * 0.12); y < height - 1; y++) {
    const s = score(y);
    if (s > best) {
      bottom = y;
      best = s;
    }
  }
  function side(left: boolean) {
    let edge = left ? 0 : width,
      threshold = 14;
    for (let i = 2; i < width * 0.23; i++) {
      const x = left ? i : width - i;
      let sum = 0,
        count = 0;
      for (let y = top + 2; y < bottom - 2; y++) {
        sum += Math.min(80, contrast(color(x - 2, y), color(x + 1, y)));
        count++;
      }
      if (count && sum / count > threshold) {
        threshold = sum / count;
        edge = x;
      }
    }
    return edge;
  }
  const left = side(true),
    right = side(false);
  const sx = frame.width / width,
    sy = frame.height / height;
  return bounded(
    {
      x: (left + width * 0.03) * sx,
      y: (top + (bottom - top) * 0.14) * sy,
      width: (right - left - width * 0.06) * sx,
      height: (bottom - top) * 0.72 * sy,
    },
    frame,
  );
}
export function suggestPanel(image: HTMLImageElement, frame: Frame) {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 640 / frame.width, 480 / frame.height);
  canvas.width = Math.round(frame.width * scale);
  canvas.height = Math.round(frame.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.width || !canvas.height) return null;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return detectPanel(
    ctx.getImageData(0, 0, canvas.width, canvas.height).data,
    canvas.width,
    canvas.height,
    frame,
  );
}
