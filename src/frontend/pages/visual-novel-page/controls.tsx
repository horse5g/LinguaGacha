import { FolderOpen, Copy } from "lucide-react";
import { useI18n } from "@frontend/app/locale/locale-context";
import { push_error_toast, push_toast } from "@frontend/app/feedback/desktop-toast";
import { AppButton } from "@frontend/widgets/app-button";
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
