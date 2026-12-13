import { type JSX, useState } from "react";
import { ScanSearch, ListChecks, PackageCheck } from "lucide-react";
import { useI18n } from "@frontend/app/locale/locale-context";
import { useTool } from "./use-vn-tool";
import { PathField, CopyReport } from "./controls";
import { Patches } from "./patches";
import { Review } from "./review";
import { Card } from "@frontend/widgets/card/card";
import { AppButton } from "@frontend/widgets/app-button";
import type { GameInspection } from "@shared/vn-tools";
import "./visual-novel-page.css";

function Inspection() {
  const { t } = useI18n();
  const tool = useTool();
  const roles: Record<string, string> = {
    choice: t("toolbox_page.vn.choice"),
    system: t("toolbox_page.vn.system"),
    speaker: t("toolbox_page.vn.speaker"),
    dialogue: t("toolbox_page.vn.dialogue"),
    unnamed: t("toolbox_page.vn.unnamed"),
    other: t("toolbox_page.vn.other"),
  };
  const issues: Record<string, string> = {
    "ambiguous filter": t("toolbox_page.vn.ambiguous"),
    "check key or filter": t("toolbox_page.vn.key"),
    "unsupported or damaged script": t("toolbox_page.vn.damaged"),
    "missing file or codec": t("toolbox_page.vn.missing_codec"),
  };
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
              {file.issue && <p>{issues[file.issue] ?? file.issue}</p>}
              <div className="vn-detail">
                {[
                  file.filter,
                  file.profile === undefined
                    ? undefined
                    : t("toolbox_page.vn.profile") + " " + file.profile,
                  file.key_available ? t("toolbox_page.vn.key_present") : undefined,
                  ...Object.entries(file.roles ?? {}).map(
                    ([role, count]) => (roles[role] ?? role) + " " + count,
                  ),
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
  const [mode, setMode] = useState<"inspect" | "review" | "patches">("inspect");
  const { t } = useI18n();
  return (
    <div className="vn-page page-shell page-shell--full">
      <div className="vn-content">
        <div className="vn-tabs">
          <AppButton
            variant={mode === "inspect" ? "secondary" : "ghost"}
            aria-pressed={mode === "inspect"}
            onClick={() => setMode("inspect")}
          >
            <ScanSearch aria-hidden="true" />
            {t("toolbox_page.vn.inspect")}
          </AppButton>
          <AppButton
            variant={mode === "review" ? "secondary" : "ghost"}
            aria-pressed={mode === "review"}
            onClick={() => setMode("review")}
          >
            <ListChecks aria-hidden="true" />
            {t("toolbox_page.vn.review")}
          </AppButton>
          <AppButton
            variant={mode === "patches" ? "secondary" : "ghost"}
            aria-pressed={mode === "patches"}
            onClick={() => setMode("patches")}
          >
            <PackageCheck aria-hidden="true" />
            {t("toolbox_page.vn.patches")}
          </AppButton>
        </div>
        <div className="vn-pane" hidden={mode !== "patches"}>
          <Patches />
        </div>
        <div className="vn-pane" hidden={mode !== "inspect"}>
          <Inspection />
        </div>
        <div className="vn-pane" hidden={mode !== "review"}>
          <Review />
        </div>
      </div>
    </div>
  );
}
