import { type JSX, useLayoutEffect, useRef, useState } from "react";
import { Scan } from "lucide-react";
import { useI18n } from "@frontend/app/locale/locale-context";
import { push_error_toast } from "@frontend/app/feedback/desktop-toast";
import { AppButton } from "@frontend/widgets/app-button";
import type { DialogueTextbox } from "@shared/proofreading/proofreading-types";
import { parsePreference, patchRegion, preferenceKey, type Preference } from "../dialogue-boundary";
import { rememberFont, sessionFont, type GameFont } from "../session-font";
import { OverflowReport } from "./overflow-report";
import { BoundarySetup } from "./boundary-setup";
import { useDialogueFit } from "./use-dialogue-fit";

type Props = {
  speaker: string;
  text: string;
  textbox: DialogueTextbox | undefined;
  project: string;
  engine: string;
  disabled: boolean;
};

export function DialoguePreview(props: Props): JSX.Element {
  const id = preferenceKey(props.project, props.engine);
  return <Preview key={id} {...props} storageKey={id} />;
}

function Preview({
  speaker,
  text,
  textbox,
  project,
  engine,
  storageKey,
  disabled,
}: Props & { storageKey: string }) {
  const { t } = useI18n();
  const [preference, setPreference] = useState<Preference>(() => {
    try {
      return parsePreference(localStorage.getItem(storageKey));
    } catch {
      // Keep the preview available when local storage is blocked.
      return null;
    }
  });
  const [editing, setEditing] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const manual = preference && preference !== "off" ? preference : null;
  const area = manual
    ? { ...manual.region, font: manual.font, leading: manual.leading }
    : preference !== "off" && textbox
      ? patchRegion(textbox)
      : undefined;
  const family = sessionFont(storageKey)?.face.family;
  const fit = useDialogueFit(text, area, family);
  const width = area?.width;
  const [display, setDisplay] = useState({ scale: 1, height: 0 });
  useLayoutEffect(() => {
    const box = viewport.current;
    const content = fit.content.current;
    if (!box || !content) return;
    box.scrollTop = 0;
    box.scrollLeft = 0;
    // Scale for display only. Keep text layout in game pixels regardless of dialog width.
    const resize = () => {
      const scale = width && box.clientWidth ? Math.min(1, box.clientWidth / width) : 1;
      const height = Math.ceil(content.scrollHeight * scale);
      setDisplay((previous) =>
        previous.height === height && previous.scale === scale ? previous : { scale, height },
      );
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    observer.observe(content);
    return () => observer.disconnect();
  }, [text, width, family, fit.content]);
  function save(value: Preference, font?: GameFont) {
    try {
      if (value === null) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, JSON.stringify(value));
      rememberFont(storageKey, font);
      setPreference(value);
      setEditing(false);
    } catch (error) {
      push_error_toast(t("app.feedback.operation_failed"), error);
    }
  }
  return (
    <section className="proofreading-page__preview">
      <div className="proofreading-page__preview-heading">
        <span>{t("proofreading_page.fields.dialogue_preview")}</span>
        {speaker && <strong title={speaker}>{speaker}</strong>}
        {area && (
          <span role="status">
            {fit.overflow ? t("proofreading_page.fields.dialogue_overflow") : null}
          </span>
        )}
        <OverflowReport project={project} disabled={disabled || !project} />
        <AppButton
          className="vn-setup-trigger"
          variant="secondary"
          size="xs"
          disabled={disabled || !project}
          onClick={() => setEditing(true)}
        >
          <Scan aria-hidden="true" />
          {t("proofreading_page.boundary.setup")}
        </AppButton>
      </div>
      <div className="proofreading-page__preview-box" ref={viewport} data-bounded={!!area}>
        <div className="vn-preview-scale" style={area ? { height: display.height } : undefined}>
          <div
            ref={fit.content}
            dir="auto"
            className="vn-draft"
            style={{ ...fit.style, transform: "scale(" + display.scale + ")" }}
          >
            {text}
          </div>
        </div>
      </div>
      {editing && (
        <BoundarySetup
          storageKey={storageKey}
          text={text}
          speaker={speaker}
          project={project}
          engine={engine}
          manual={manual}
          textbox={textbox}
          active={!!area}
          onSave={save}
          onClose={() => setEditing(false)}
        />
      )}
    </section>
  );
}
