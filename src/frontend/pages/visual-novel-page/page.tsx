import { type JSX, useState } from "react";
import { FolderOpen, Copy, ScanSearch } from "lucide-react";
import { useI18n } from "@frontend/app/locale/locale-context";
import { useTool } from "./use-vn-tool";
import { push_error_toast, push_toast } from "@frontend/app/feedback/desktop-toast";
import { Card } from "@frontend/widgets/card/card";
import { AppButton } from "@frontend/widgets/app-button";
import type { GameInspection } from "@shared/vn-tools";
import "./visual-novel-page.css";

export function PathField({
  label,
  value,
  choose,
  disabled,
  clear,
}: {
  label: string;
  value: string;
  choose: () => void;
  disabled: boolean;
  clear?: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="vn-path">
      <AppButton variant="outline" disabled={disabled} onClick={choose}>
        <FolderOpen aria-hidden="true" />
        {label}
      </AppButton>
      <span title={value}>{value || t("toolbox_page.vn.choose")}</span>
      {clear && value && (
        <AppButton size="sm" variant="ghost" disabled={disabled} onClick={clear}>
          {t("app.action.reset")}
        </AppButton>
      )}
    </div>
  );
}

export function CopyReport({ data }: { data: unknown }) {
  const { t } = useI18n();
  async function copy() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      push_toast("success", t("app.feedback.operation_success"));
    } catch (error) {
      push_error_toast(t("app.feedback.copy_failed"), error);
    }
  }
  return (
    <AppButton variant="outline" size="sm" onClick={() => void copy()}>
      <Copy aria-hidden="true" />
      {t("toolbox_page.vn.copy")}
    </AppButton>
  );
}

function Inspection() {
  const { t } = useI18n();
  const tool = useTool();
  const [folder, setFolder] = useState("");
  const [report, setReport] = useState<GameInspection | null>(null);
  return (
    <>
      <Card variant="group" className="vn-panel">
        <PathField
          label={t("toolbox_page.vn.folder")}
          value={folder}
          disabled={tool.busy}
          choose={() =>
            void tool.pick(
              () => window.desktopApp.pickSourceDirectoryPath(),
              (value) => {
                setFolder(value);
                setReport(null);
              },
            )
          }
        />
        <div className="vn-actions">
          <AppButton
            disabled={tool.busy || !folder}
            onClick={() => {
              setReport(null);
              void tool.request<GameInspection>("/api/toolbox/vn/inspect", { folder }, setReport);
            }}
          >
            <ScanSearch aria-hidden="true" />
            {t("toolbox_page.vn.scan")}
          </AppButton>
          {report && <CopyReport data={report} />}
        </div>
      </Card>
      {report && (
        <Card variant="group" className="vn-panel">
          <div className="vn-summary">
            <strong>{report.engines.join(" · ")}</strong>
            <span>
              {t("toolbox_page.vn.rows")} {report.files.reduce((n, f) => n + (f.rows ?? 0), 0)}
            </span>
            <span>
              {t("toolbox_page.vn.fonts")} {report.fonts.length}
            </span>
          </div>
          {!report.files.length && !report.fonts.length && <p>{t("toolbox_page.vn.empty")}</p>}
          {report.files.map((file) => (
            <div key={file.file} className="vn-entry">
              <div className="vn-summary">
                <strong>{file.file}</strong>
                <span>{file.engine ?? file.candidate}</span>
                <span className={file.status === "failed" ? "vn-warning" : undefined}>
                  {t(
                    file.status === "readable"
                      ? "toolbox_page.vn.readable"
                      : file.status === "failed"
                        ? "toolbox_page.vn.failed"
                        : file.status === "unsupported"
                          ? "toolbox_page.vn.unsupported"
                          : "toolbox_page.vn.no_dialogue",
                  )}
                </span>
              </div>
              {file.issue && <p>{file.issue}</p>}
              <div className="vn-detail">
                {[
                  file.filter,
                  file.method,
                  file.profile,
                  ...Object.entries(file.roles ?? {}).map(([role, count]) => role + " " + count),
                ]
                  .filter((v) => v !== undefined)
                  .join(" · ")}
              </div>
              {!!file.skipped?.length && (
                <details>
                  <summary>
                    {t("toolbox_page.vn.skipped")} ({file.skipped.length})
                  </summary>
                  {file.skipped.map((name, i) => (
                    <p key={i}>{name}</p>
                  ))}
                </details>
              )}
            </div>
          ))}
          {!!report.fonts.length && (
            <details className="vn-entry">
              <summary>{t("toolbox_page.vn.fonts")}</summary>
              {report.fonts.map((name) => (
                <p key={name}>{name}</p>
              ))}
            </details>
          )}
        </Card>
      )}
    </>
  );
}

export function VisualNovelPage(): JSX.Element {
  const { t } = useI18n();
  return (
    <div className="vn-page page-shell page-shell--full">
      <div className="vn-content">
        <h2>{t("toolbox_page.vn.inspect")}</h2>
        <Inspection />
      </div>
    </div>
  );
}
