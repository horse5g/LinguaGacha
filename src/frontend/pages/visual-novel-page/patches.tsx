import { useState } from "react";
import { PackageCheck, Undo2 } from "lucide-react";
import { useI18n } from "@frontend/app/locale/locale-context";
import { AppButton } from "@frontend/widgets/app-button";
import { AppConfirmDialog } from "@frontend/widgets/app-alert-dialog";
import { Card } from "@frontend/widgets/card/card";
import type { PatchResult } from "@shared/vn-tools";
import { PathField } from "./controls";
import { useTool } from "./use-vn-tool";

type Pending =
  | { action: "install"; game: string; patch: string }
  | { action: "restore"; game: string };
export function Patches() {
  const { t } = useI18n();
  const tool = useTool();
  const [game, setGame] = useState("");
  const [patch, setPatch] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [result, setResult] = useState<PatchResult | null>(null);
  const locked = tool.busy || pending !== null;
  function pick(select: (value: string) => void) {
    void tool.pick(
      () => window.desktopApp.pickSourceFilePaths(),
      (value) => {
        select(value);
        setResult(null);
      },
    );
  }
  async function confirm() {
    if (!pending || tool.busy) return;
    setResult(null);
    // Submit the exact paths displayed for confirmation, even across delayed re-renders.
    const operation = pending;
    setPending(null);
    await tool.request<PatchResult>(
      "/api/toolbox/vn/patch",
      { ...operation, confirmed: true },
      setResult,
    );
  }
  return (
    <>
      <Card variant="group" className="vn-panel">
        <p className="vn-detail">{t("toolbox_page.vn.patch_hint")}</p>
        <PathField
          label={t("toolbox_page.vn.game")}
          value={game}
          disabled={locked}
          choose={() => pick(setGame)}
        />
        <PathField
          label={t("toolbox_page.vn.patch")}
          value={patch}
          disabled={locked}
          choose={() => pick(setPatch)}
          clear={() => {
            setPatch("");
            setResult(null);
          }}
        />
        <div className="vn-actions">
          <AppButton
            variant="outline"
            disabled={locked || !game}
            onClick={() => setPending({ action: "restore", game })}
          >
            <Undo2 aria-hidden="true" />
            {t("toolbox_page.vn.restore")}
          </AppButton>
          <AppButton
            disabled={locked || !game || !patch || game === patch}
            onClick={() => setPending({ action: "install", game, patch })}
          >
            <PackageCheck aria-hidden="true" />
            {t("toolbox_page.vn.install")}
          </AppButton>
        </div>
      </Card>
      {result && (
        <Card variant="group" className="vn-panel vn-outcome" role="status">
          {"installed" in result ? (
            <>
              <strong>{t("toolbox_page.vn.installed")}</strong>
              <span>{result.installed}</span>
              <strong>{t("toolbox_page.vn.backup")}</strong>
              <span>{result.backup}</span>
            </>
          ) : (
            <>
              <strong>{t("toolbox_page.vn.restored")}</strong>
              <span>{result.restored}</span>
            </>
          )}
        </Card>
      )}
      <AppConfirmDialog
        open={pending !== null}
        confirmDelay
        onClose={() => setPending(null)}
        onConfirm={confirm}
        description={
          pending && (
            <span className="vn-outcome">
              {t(
                pending.action === "install" ? "toolbox_page.vn.replace" : "toolbox_page.vn.revert",
              )}
              {"\n\n"}
              {t("toolbox_page.vn.game")}
              {"\n"}
              {pending.game}
              {pending.action === "install" && (
                <>
                  {"\n\n"}
                  {t("toolbox_page.vn.patch")}
                  {"\n"}
                  {pending.patch}
                </>
              )}
            </span>
          )
        }
      />
    </>
  );
}
