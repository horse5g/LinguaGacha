import { useLayoutEffect, useRef, useState } from "react";
import type { Frame } from "../dialogue-boundary";

export type TextArea = Frame & { font: number; leading: number };

// Measure the same unscaled DOM text in the editor and the calibration overlay.
// Browser layout accounts for fallback fonts, hard line breaks and CJK wrapping.
export function useDialogueFit(text: string, area?: TextArea, fontFamily?: string) {
  const content = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const { width, height, font, leading } = area ?? {};
  useLayoutEffect(() => {
    const element = content.current;
    if (!element || width === undefined || height === undefined) return;
    const measure = () => setOverflow(element.scrollHeight > height || element.scrollWidth > width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, width, height, font, leading, fontFamily]);
  return {
    content,
    overflow: !!area && overflow,
    style: area
      ? { width: area.width, fontFamily, fontSize: area.font, lineHeight: area.leading + "px" }
      : undefined,
  };
}
