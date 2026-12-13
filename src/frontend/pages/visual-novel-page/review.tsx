import { useState, type ReactNode } from "react";
import { ListChecks } from "lucide-react";
import { useI18n } from "@frontend/app/locale/locale-context";
import { AppButton } from "@frontend/widgets/app-button";
import { Card } from "@frontend/widgets/card/card";
import type { TranslationReview } from "@shared/vn-tools";
import { PathField, CopyReport } from "./controls";
import { useTool } from "./use-vn-tool";

const batch = 50;
function Findings<T>({
  label,
  items,
  render,
}: {
  label: string;
  items: T[];
  render: (row: T) => ReactNode;
}) {
  const { t } = useI18n();
  const [count, setCount] = useState(batch);
  return (
    <details className="vn-entry" open={items.length > 0}>
      <summary>
        {label} ({items.length})
      </summary>
      {items.slice(0, count).map((item, i) => (
        <div className="vn-finding" key={i}>
          {render(item)}
        </div>
      ))}
      {count < items.length && (
        <AppButton size="sm" variant="outline" onClick={() => setCount(count + batch)}>
          {t("toolbox_page.vn.more")}
        </AppButton>
      )}
    </details>
  );
}

export function Review() {
  const { t } = useI18n();
  const tool = useTool();
  const [paths, setPaths] = useState({ project: "", font: "", terms: "" });
  const [report, setReport] = useState<TranslationReview | null>(null);
  function update(key: keyof typeof paths, value: string) {
    setPaths((prev) => ({ ...prev, [key]: value }));
    setReport(null);
  }
  return (
    <>
      <Card variant="group" className="vn-panel">
        {(["project", "font", "terms"] as const).map((key) => (
          <PathField
            key={key}
            label={t(
              key === "project"
                ? "toolbox_page.vn.project"
                : key === "font"
                  ? "toolbox_page.vn.font"
                  : "toolbox_page.vn.terms",
            )}
            value={paths[key]}
            disabled={tool.busy}
            choose={() =>
              void tool.pick(
                () =>
                  key === "project"
                    ? window.desktopApp.pickProjectFilePath()
                    : window.desktopApp.pickSourceFilePaths(),
                (value) => update(key, value),
              )
            }
            {...(key !== "project" && { clear: () => update(key, "") })}
          />
        ))}
        <div className="vn-actions">
          <AppButton
            disabled={!paths.project || tool.busy}
            onClick={() => {
              setReport(null);
              void tool.request<TranslationReview>(
                "/api/toolbox/vn/review",
                { project: paths.project, font: paths.font || null, terms: paths.terms || null },
                setReport,
              );
            }}
          >
            <ListChecks aria-hidden="true" />
            {t("toolbox_page.vn.run_review")}
          </AppButton>
          {report && <CopyReport data={report} />}
        </div>
      </Card>
      {report && (
        <Card className="vn-panel" variant="group">
          <strong>
            {t("toolbox_page.vn.processed")} {report.processed}
          </strong>
          <Findings
            label={t("toolbox_page.vn.conflicts")}
            items={report.conflicts}
            render={(row) => (
              <>
                <strong>{row.source}</strong>
                {row.translations.map((tr) => (
                  <div key={tr.at}>
                    {tr.text} <span className="vn-detail">{tr.at}</span>
                  </div>
                ))}
              </>
            )}
          />
          {paths.terms && (
            <Findings
              label={t("toolbox_page.vn.terminology")}
              items={report.terminology}
              render={(row) => (
                <>
                  {row.source} → {row.expected} <span className="vn-detail">{row.at}</span>
                </>
              )}
            />
          )}
          {report.missing_glyphs !== null && (
            <Findings
              label={t("toolbox_page.vn.missing")}
              items={report.missing_glyphs}
              render={(row) => (
                <>
                  <strong>{row.character}</strong> {row.code}{" "}
                  <span className="vn-detail">{row.at}</span>
                </>
              )}
            />
          )}
        </Card>
      )}
    </>
  );
}
