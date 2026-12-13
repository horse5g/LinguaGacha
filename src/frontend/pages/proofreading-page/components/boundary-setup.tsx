import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { ImagePlus, Eye, EyeOff, MoveDiagonal2 } from "lucide-react";
import { useI18n } from "@frontend/app/locale/locale-context";
import { extract_file_name } from "@frontend/app/desktop/path";
import { AppPageDialog } from "@frontend/widgets/app-page-dialog";
import { AppButton } from "@frontend/widgets/app-button";
import { Input } from "@frontend/widgets/input";
import type { DialogueTextbox } from "@shared/proofreading/proofreading-types";
import {
  bounded,
  clamp,
  dragRegion,
  initialBoundary,
  maxDimension,
  maxFont,
  minSize,
  projectPoint,
  rescale,
  type Boundary,
  type Drag,
  type Preference,
} from "../dialogue-boundary";
import { useDialogueFit } from "./use-dialogue-fit";
import { GameFontPicker } from "./game-font";
import { sessionFont, type GameFont } from "../session-font";
import { suggestPanel } from "../textbox-detection";
import "./boundary-setup.css";

type Props = {
  text: string;
  speaker: string;
  project: string;
  engine: string;
  manual: Boundary | null;
  textbox: DialogueTextbox | undefined;
  active: boolean;
  storageKey: string;
  onSave: (value: Preference, font?: GameFont) => void;
  onClose: () => void;
};

function Pixels({
  label,
  value,
  min,
  max,
  update,
  scaleFromStart,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  scaleFromStart?: boolean;
  update: (value: number) => void;
}) {
  // Scale each keystroke against the original frame. Repeated rounding while
  // entering e.g. 1920 via 1, 19 and 192 would otherwise distort the region.
  const origin = useRef<((n: number) => void) | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className="vn-pixels">
      <span>{label}</span>
      <Input
        type="number"
        min={min}
        max={max}
        value={draft ?? value}
        onChange={(e) => {
          setDraft(e.target.value);
          if (scaleFromStart) origin.current ??= update;
          if (Number.isFinite(e.target.valueAsNumber))
            (origin.current ?? update)(clamp(e.target.valueAsNumber, min, max));
        }}
        onBlur={() => {
          origin.current = null;
          setDraft(null);
        }}
      />
    </label>
  );
}

export function BoundarySetup(props: Props) {
  const { t } = useI18n();
  const [value, setValue] = useState(() => props.manual ?? initialBoundary(props.textbox));
  const { region, frame, font, leading } = value;
  const [reference, setReference] = useState<File | null>(null);
  const [hidden, setHidden] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [missed, setMissed] = useState(false);
  const [loading, setLoading] = useState(false);
  const image = useRef<HTMLImageElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<(Drag & { id: number }) | null>(null);
  const [scale, setScale] = useState(1);
  const [gameFont, setGameFont] = useState(() => sessionFont(props.storageKey));
  const [fontLoading, setFontLoading] = useState(false);
  const fit = useDialogueFit(props.text, { ...region, font, leading }, gameFont?.face.family);

  useEffect(() => {
    const img = image.current;
    if (!reference || !img) return;
    const url = URL.createObjectURL(reference);
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [reference]);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    const measure = () => setScale(element.clientWidth / frame.width || 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [frame.width]);

  function point(event: PointerEvent<HTMLDivElement>) {
    return projectPoint(
      { x: event.clientX, y: event.clientY },
      event.currentTarget.getBoundingClientRect(),
      frame,
    );
  }
  function start(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || drag.current || loading) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    const action = (event.target as Element).closest(".vn-grip")
      ? "resize"
      : (event.target as Element).closest(".vn-region")
        ? "move"
        : "draw";
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, action, start: point(event), original: region };
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const end = point(event);
    if (
      gesture.action === "draw" &&
      (Math.abs(gesture.start.x - end.x) < minSize || Math.abs(gesture.start.y - end.y) < minSize)
    )
      return;
    setValue((prev) => ({ ...prev, region: dragRegion(gesture, end, prev.frame) }));
  }
  function cancel(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (gesture?.id === event.pointerId) {
      setValue((prev) => ({ ...prev, region: gesture.original }));
      drag.current = null;
    }
  }
  function reject() {
    setReference(null);
    setInvalid(true);
    setLoading(false);
  }
  const placement = {
    left: (region.x / frame.width) * 100 + "%",
    top: (region.y / frame.height) * 100 + "%",
    width: (region.width / frame.width) * 100 + "%",
    height: (region.height / frame.height) * 100 + "%",
  };
  return (
    <div onKeyDown={(e) => e.stopPropagation()}>
      <AppPageDialog
        open
        size="viewport"
        dismissBehavior="escape-only"
        onClose={props.onClose}
        primaryAction={{
          label: t("proofreading_page.boundary.save"),
          shortcut: "save",
          disabled: loading || fontLoading,
          onSelect: () => props.onSave(value, gameFont),
        }}
        footerStart={
          <>
            {props.active && (
              <AppButton variant="outline" size="sm" onClick={() => props.onSave("off")}>
                {t("proofreading_page.boundary.disable")}
              </AppButton>
            )}
            {props.textbox && (!props.active || props.manual) && (
              <AppButton variant="ghost" size="sm" onClick={() => props.onSave(null)}>
                {t("proofreading_page.boundary.automatic")}
              </AppButton>
            )}
          </>
        }
      >
        <div className="vn-calibration">
          <div className="vn-guide">
            <strong>{t("proofreading_page.boundary.setup")}</strong>
            <span title={props.project}>
              {props.engine} · {extract_file_name(props.project)}
            </span>
          </div>
          <p>{t("proofreading_page.boundary.guide")}</p>
          <div className="vn-toolbar">
            <input
              hidden
              type="file"
              accept="image/png,image/jpeg,image/webp"
              ref={picker}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
                  reject();
                  return;
                }
                setMissed(false);
                setInvalid(false);
                setLoading(true);
                setReference(file);
              }}
            />
            <AppButton
              size="sm"
              variant="outline"
              disabled={loading}
              onClick={() => picker.current?.click()}
            >
              <ImagePlus aria-hidden="true" />
              {t("proofreading_page.boundary.reference")}
            </AppButton>
            {reference && (
              <AppButton
                size="sm"
                variant="outline"
                disabled={loading}
                onClick={() => {
                  const detected = image.current && suggestPanel(image.current, frame);
                  setMissed(!detected);
                  if (detected) setValue({ ...value, region: detected });
                }}
              >
                {t("proofreading_page.boundary.detect")}
              </AppButton>
            )}
            <AppButton size="sm" variant="ghost" onClick={() => setHidden(!hidden)}>
              {hidden ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
              {t(hidden ? "proofreading_page.boundary.show" : "proofreading_page.boundary.hide")}
            </AppButton>
            <AppButton
              size="sm"
              variant="ghost"
              onClick={() => {
                setMissed(false);
                setValue(initialBoundary(props.textbox));
                setReference(null);
                setInvalid(false);
                setLoading(false);
                setHidden(false);
              }}
            >
              {t("app.action.reset")}
            </AppButton>
            <GameFontPicker
              storageKey={props.storageKey}
              selected={gameFont}
              choose={setGameFont}
              busy={setFontLoading}
            />
            <span>
              {frame.width} × {frame.height}
            </span>
          </div>
          {reference && missed && <p role="status">{t("proofreading_page.boundary.missed")}</p>}
          {invalid && <p role="alert">{t("proofreading_page.boundary.invalid")}</p>}
          <div className="vn-stage-wrap">
            <div
              className="vn-stage"
              ref={stage}
              tabIndex={-1}
              style={{
                aspectRatio: frame.width + "/" + frame.height,
                maxWidth: "calc(48vh * " + frame.width / frame.height + ")",
              }}
              onPointerDown={start}
              onPointerMove={move}
              onPointerCancel={cancel}
              onLostPointerCapture={cancel}
              onPointerUp={(event) => {
                if (drag.current?.id === event.pointerId) {
                  move(event);
                  drag.current = null;
                }
              }}
            >
              {reference ? (
                <img
                  ref={image}
                  alt=""
                  draggable={false}
                  onError={reject}
                  onLoad={(e) => {
                    const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
                    if (
                      Math.min(width, height) < minSize ||
                      Math.max(width, height) > maxDimension
                    ) {
                      reject();
                      return;
                    }
                    setValue((prev) => rescale(prev, { width, height }));
                    setLoading(false);
                  }}
                />
              ) : (
                <div className="vn-sample">
                  <strong>{props.speaker}</strong>
                </div>
              )}
              <div className="vn-region" data-overflow={fit.overflow} style={placement}>
                <div className="vn-mask" style={{ opacity: hidden ? 0 : 1 }}>
                  <div
                    ref={fit.content}
                    dir="auto"
                    className="vn-draft"
                    style={{ ...fit.style, transform: "scale(" + scale + ")" }}
                  >
                    {props.text}
                  </div>
                </div>
                <div className="vn-grip">
                  <MoveDiagonal2 aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
          <div className="vn-dimensions">
            {(["width", "height"] as const).map((axis) => (
              <Pixels
                key={"frame" + axis}
                label={t(
                  axis === "width"
                    ? "proofreading_page.boundary.screenWidth"
                    : "proofreading_page.boundary.screenHeight",
                )}
                value={frame[axis]}
                min={minSize}
                max={maxDimension}
                update={(n) => setValue(rescale(value, { ...frame, [axis]: n }))}
                scaleFromStart
              />
            ))}
            {(["x", "y", "width", "height"] as const).map((key) => (
              <Pixels
                key={key}
                label={
                  key === "width"
                    ? t("proofreading_page.boundary.width")
                    : key === "height"
                      ? t("proofreading_page.boundary.height")
                      : key.toUpperCase()
                }
                value={region[key]}
                min={key === "x" || key === "y" ? 0 : minSize}
                max={
                  key === "x"
                    ? frame.width - region.width
                    : key === "y"
                      ? frame.height - region.height
                      : frame[key]
                }
                update={(n) =>
                  setValue({ ...value, region: bounded({ ...region, [key]: n }, frame) })
                }
              />
            ))}
            <Pixels
              label={t("proofreading_page.boundary.font")}
              value={font}
              min={1}
              max={maxFont}
              update={(n) => setValue({ ...value, font: n, leading: Math.max(leading, n) })}
            />
            <Pixels
              label={t("proofreading_page.boundary.leading")}
              value={leading}
              min={font}
              max={maxFont * 2}
              update={(n) => setValue({ ...value, leading: n })}
            />
          </div>
          <div className="vn-guide">
            <span>{t("proofreading_page.boundary.scope")}</span>
            <strong role="status" data-overflow={fit.overflow}>
              {t(
                fit.overflow
                  ? "proofreading_page.fields.dialogue_overflow"
                  : "proofreading_page.boundary.fits",
              )}
            </strong>
          </div>
        </div>
      </AppPageDialog>
    </div>
  );
}
