import { useState, useRef } from "react";
import { useI18n } from "@frontend/app/locale/locale-context";
import { api_fetch } from "@frontend/app/desktop/desktop-api";
import {
  push_error_toast,
  push_toast,
  run_modal_progress_toast,
} from "@frontend/app/feedback/desktop-toast";
type Picker = () => Promise<{ canceled: boolean; paths: string[] }>;

export function useTool() {
  const { t } = useI18n();
  const active = useRef(false);
  const [busy, setBusy] = useState(false);
  async function run(job: () => Promise<void>) {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    try {
      await job();
    } catch (error) {
      push_error_toast(t("app.feedback.operation_failed"), error);
    } finally {
      active.current = false;
      setBusy(false);
    }
  }
  function pick(picker: Picker, select: (value: string) => void) {
    return run(async () => {
      const result = await picker();
      if (result.canceled) return;
      if (result.paths.length !== 1) {
        push_toast("warning", t("app.drop.select_multiple_unavailable"));
        return;
      }
      select(result.paths[0]!);
    });
  }
  function request<T>(route: string, body: Record<string, unknown>, done: (value: T) => void) {
    return run(async () => {
      const data = await run_modal_progress_toast({
        message: t("app.feedback.operation_running"),
        show_for_entire_task: true,
        task: () => api_fetch<T>(route, body),
      });
      done(data);
    });
  }
  return { busy, pick, request };
}
