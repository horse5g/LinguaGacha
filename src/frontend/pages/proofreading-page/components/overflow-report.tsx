import { useState, useEffect, useRef } from "react";
import { useI18n } from "@frontend/app/locale/locale-context";
import { AppButton } from "@frontend/widgets/app-button";
import { AppPageDialog } from "@frontend/widgets/app-page-dialog";
import { api_fetch } from "@frontend/app/desktop/desktop-api";
import { push_error_toast } from "@frontend/app/feedback/desktop-toast";
import type { OverflowRow } from "@shared/vn-tools";
import { scanOverflow, type Report } from "../overflow-scan";

export function OverflowReport({ project, disabled }: { project: string; disabled: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div onKeyDown={(e) => e.stopPropagation()}>
      <AppButton variant="secondary" size="xs" disabled={disabled} onClick={() => setOpen(true)}>
        {t("proofreading_page.boundary.scan")}
      </AppButton>
      {open && (
        <AppPageDialog open size="viewport" onClose={() => setOpen(false)}>
          <Results project={project} close={() => setOpen(false)} />
        </AppPageDialog>
      )}
    </div>
  );
}
function Results({ project, close }: { project: string; close: () => void }) {
  const { t } = useI18n();
  const errorLabel = t("app.feedback.operation_failed");
  const host = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState<Report>();
  const [progress, setProgress] = useState(0);
  const [page, setPage] = useState(0);
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  }, [close]);
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    async function run() {
      const rows = await api_fetch<OverflowRow[]>("/api/toolbox/vn/overflow", { project }, signal);
      signal.throwIfAborted();
      const report = await scanOverflow(project, rows, host.current!, signal, setProgress);
      if (!signal.aborted) setResult(report);
    }
    void run().catch((error) => {
      if (!signal.aborted) {
        push_error_toast(errorLabel, error);
        closeRef.current();
      }
    });
    return () => controller.abort();
  }, [project, errorLabel]);
  return (
    <div className="vn-calibration">
      <div ref={host} className="vn-measure" aria-hidden="true" />
      <strong>{t("proofreading_page.boundary.scan")}</strong>
      {!result ? (
        <span role="status">
          {t("app.feedback.operation_running")} {progress}
        </span>
      ) : (
        <>
          <div className="vn-guide" role="status">
            <span>
              {t("proofreading_page.boundary.checked")} {result.checked}
            </span>
            <span>
              {t("proofreading_page.boundary.skipped")} {result.skipped}
            </span>
            <strong data-overflow={!!result.issues.length}>
              {t("proofreading_page.fields.dialogue_overflow")} {result.issues.length}
            </strong>
          </div>
          {result.issues.length > 50 && (
            <div className="vn-toolbar">
              <AppButton size="sm" disabled={!page} onClick={() => setPage(page - 1)}>
                ←
              </AppButton>
              {page + 1} / {Math.ceil(result.issues.length / 50)}
              <AppButton
                size="sm"
                disabled={(page + 1) * 50 >= result.issues.length}
                onClick={() => setPage(page + 1)}
              >
                →
              </AppButton>
            </div>
          )}
          {result.issues.slice(page * 50, page * 50 + 50).map(({ row, fit, suggestion }, index) => (
            <div className="vn-issue" key={index}>
              <strong>{row.at}</strong>
              <div dir="auto">{row.text}</div>
              {suggestion && (
                <p>
                  {t("proofreading_page.boundary.alternative")} · {suggestion}
                </p>
              )}
              {fit && (
                <p>
                  {t("proofreading_page.boundary.suggest")} {fit.font} / {fit.leading}
                </p>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
