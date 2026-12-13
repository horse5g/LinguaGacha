import { it, expect, vi } from "vitest";
import { scanOverflow } from "./overflow-scan";
import { initialBoundary, preferenceKey } from "./dialogue-boundary";
it("uses the configured engine only, measures alternatives and suggests a size that fits", async () => {
  const host = document.createElement("div");
  const key = preferenceKey("test.lg", "KIRIKIRI");
  const key2 = preferenceKey("test.lg", "ADVHD");
  localStorage.setItem(key, JSON.stringify(initialBoundary()));
  localStorage.setItem(key2, JSON.stringify("off"));
  const spy = vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.textContent === "Short" ? 20 : parseInt(this.style.fontSize) * 8;
  });
  try {
    const row = { engine: "KIRIKIRI", text: "Too long", at: "intro", alternative: "Short" };
    const textbox = { font_size: 20, width: 480, lines: 1 };
    const result = await scanOverflow(
      "test.lg",
      [
        row,
        { ...row, engine: "SIGLUS" },
        { ...row, engine: "ADVHD", textbox },
        { ...row, engine: "ARTEMIS", textbox },
      ],
      host,
      new AbortController().signal,
      vi.fn(),
    );
    expect(result).toMatchObject({
      checked: 2,
      skipped: 2,
      issues: [
        { fit: { font: 22, leading: 33 }, suggestion: "Short" },
        { fit: null, suggestion: "Short" },
      ],
    });
    expect(host.childElementCount).toBe(0);
  } finally {
    spy.mockRestore();
    localStorage.removeItem(key);
    localStorage.removeItem(key2);
  }
});
