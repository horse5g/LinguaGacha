import { type JSX, useLayoutEffect, useRef, useState } from "react";
import { useI18n } from "@frontend/app/locale/locale-context";
import type { DialogueTextbox } from "@shared/proofreading/proofreading-types";

const preview_line_height = 1.5;

export function DialoguePreview({
  speaker,
  text,
  textbox,
}: {
  speaker: string;
  text: string;
  textbox: DialogueTextbox | undefined;
}): JSX.Element {
  const { t } = useI18n();
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [overflow, set_overflow] = useState(false);
  useLayoutEffect(() => {
    const box = viewport.current;
    const lines = content.current;
    if (!box || !lines) return;
    box.scrollTop = 0;
    box.scrollLeft = 0;
    if (!textbox) return;
    const measure = () =>
      set_overflow(
        lines.scrollHeight > Math.round(textbox.lines * textbox.font_size * preview_line_height) ||
          lines.scrollWidth > textbox.width,
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(lines);
    return () => observer.disconnect();
  }, [text, textbox]);
  return (
    <section className="proofreading-page__preview">
      <div className="proofreading-page__preview-heading">
        <span>{t("proofreading_page.fields.dialogue_preview")}</span>
        {speaker && <strong title={speaker}>{speaker}</strong>}
        {textbox && (
          <span role="status">
            {overflow ? t("proofreading_page.fields.dialogue_overflow") : null}
          </span>
        )}
      </div>
      <div className="proofreading-page__preview-box" ref={viewport}>
        <div
          ref={content}
          dir="auto"
          style={
            textbox && {
              width: textbox.width,
              fontSize: textbox.font_size,
              lineHeight: preview_line_height,
            }
          }
        >
          {text}
        </div>
      </div>
    </section>
  );
}
