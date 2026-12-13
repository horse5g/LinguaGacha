import { useState, useRef, useEffect } from "react";
import { useI18n } from "@frontend/app/locale/locale-context";
import { AppButton } from "@frontend/widgets/app-button";
import { push_error_toast } from "@frontend/app/feedback/desktop-toast";

import { sessionFont, type GameFont } from "../session-font";
export function GameFontPicker({
  storageKey,
  selected,
  choose,
  busy,
}: {
  storageKey: string;
  selected: GameFont | undefined;
  choose: (value: GameFont | undefined) => void;
  busy: (loading: boolean) => void;
}) {
  const { t } = useI18n();
  const picker = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[] | null>(null);
  const [loading, setLoading] = useState(false);
  const token = useRef(0);
  useEffect(
    () => () => {
      token.current++;
    },
    [],
  );
  useEffect(
    () => () => {
      if (selected && selected !== sessionFont(storageKey)) document.fonts.delete(selected.face);
    },
    [storageKey, selected],
  );
  async function load(file: File) {
    const id = ++token.current;
    busy(true);
    setLoading(true);
    try {
      if (file.size > 64 * 1024 * 1024) throw new Error(file.name);
      const face = await new FontFace(
        "lg" + crypto.randomUUID().replaceAll("-", ""),
        await file.arrayBuffer(),
      ).load();
      if (token.current !== id) return;
      document.fonts.add(face);
      choose({ face, name: file.webkitRelativePath || file.name });
    } catch (error) {
      if (token.current === id) push_error_toast(t("app.feedback.operation_failed"), error);
    } finally {
      if (token.current === id) {
        busy(false);
        setLoading(false);
      }
    }
  }
  return (
    <>
      <input
        type="file"
        hidden
        multiple
        ref={picker}
        {...{ webkitdirectory: "" }}
        onChange={(event) => {
          const list = Array.from(event.target.files ?? []).filter((file) =>
            /\.(ttf|otf)$/iu.test(file.name),
          );
          event.target.value = "";
          setFiles(list);
          if (list.length === 1) void load(list[0]!);
        }}
      />
      <AppButton
        size="sm"
        variant="outline"
        disabled={loading}
        onClick={() => picker.current?.click()}
      >
        {t("proofreading_page.boundary.fonts")}
      </AppButton>
      {files?.length === 0 && <span role="status">{t("proofreading_page.boundary.noFonts")}</span>}
      {files && files.length > 0 && (
        <div className="vn-font-list">
          {files.map((file) => (
            <AppButton
              key={file.webkitRelativePath || file.name}
              size="xs"
              variant="ghost"
              disabled={loading}
              onClick={() => void load(file)}
            >
              {file.webkitRelativePath || file.name}
            </AppButton>
          ))}
        </div>
      )}
      {selected && (
        <AppButton
          size="sm"
          variant="secondary"
          disabled={loading}
          onClick={() => choose(undefined)}
        >
          {selected.name} ×
        </AppButton>
      )}
    </>
  );
}
