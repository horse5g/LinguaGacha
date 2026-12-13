import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { create_desktop_bridge_api_mock } from "../../../test/desktop-bridge-mock";
import { VisualNovelPage } from "./page";
import type { ReactNode } from "react";
vi.mock("@frontend/widgets/app-alert-dialog", () => ({
  AppConfirmDialog: ({
    open,
    onClose,
    onConfirm,
    description,
    confirmDelay,
  }: {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    description: ReactNode;
    confirmDelay: boolean;
  }) =>
    open && confirmDelay ? (
      <div role="dialog">
        {description}
        <button onClick={onConfirm}>confirm</button>
        <button onClick={onClose}>cancel</button>
      </div>
    ) : null,
}));
const api = vi.hoisted(() => vi.fn());
const error = vi.hoisted(() => vi.fn());
vi.mock("@frontend/app/desktop/desktop-api", () => ({ api_fetch: api }));
vi.mock("@frontend/app/feedback/desktop-toast", () => ({
  push_toast: vi.fn(),
  push_error_toast: error,
  run_modal_progress_toast: ({ task }: { task: () => Promise<unknown> }) => task(),
}));
vi.mock("@frontend/app/locale/locale-context", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));
let root: Root, container: HTMLDivElement;
const project = vi.fn(),
  source = vi.fn();
const folder = vi.fn();
beforeEach(async () => {
  Object.defineProperty(window, "desktopApp", {
    configurable: true,
    value: create_desktop_bridge_api_mock({
      methods: {
        pickSourceDirectoryPath: folder,
        pickProjectFilePath: project,
        pickSourceFilePaths: source,
      },
    }),
  });
  container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
  await act(async () => root.render(<VisualNovelPage />));
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.resetAllMocks();
});
function button(key: string) {
  const target = [...container.querySelectorAll("button")].find(
    (b) => b.textContent === "toolbox_page.vn." + key,
  );
  if (!target) throw new Error(key);
  return target;
}
async function click(key: string) {
  await act(async () => button(key).click());
}
it("keeps canceled inputs, reports inspection results and invalidates stale output", async () => {
  expect(button("scan").disabled).toBe(true);
  folder
    .mockResolvedValueOnce({ canceled: false, paths: ["D:/Game"] })
    .mockResolvedValueOnce({ canceled: true, paths: [] })
    .mockResolvedValueOnce({ canceled: false, paths: ["D:/Other"] });
  await click("folder");
  await click("folder");
  api.mockResolvedValueOnce({
    engines: ["KIRIKIRI"],
    fonts: ["ui.ttf"],
    files: [
      {
        file: "base.xp3",
        rows: 2,
        roles: { choice: 2 },
        status: "readable",
        skipped: ["intro.ks"],
      },
    ],
  });
  await click("scan");
  expect(api).toHaveBeenCalledWith("/api/toolbox/vn/inspect", { folder: "D:/Game" });
  expect(container.textContent).toContain("intro.ks");
  expect(container.textContent).toContain("ui.ttf");
  expect(container.textContent).toContain("toolbox_page.vn.choice 2");
  await click("folder");
  expect(container.textContent).not.toContain("base.xp3");
  api.mockRejectedValueOnce(new Error("busy"));
  await click("scan");
  expect(error).toHaveBeenCalled();
  expect(button("scan").disabled).toBe(false);
});

it("reviews selected project with optional checks, keeping results across tabs", async () => {
  await click("review");
  expect(button("run_review").disabled).toBe(true);
  project.mockResolvedValue({ canceled: false, paths: ["D:/Novel.lg"] });
  source
    .mockResolvedValueOnce({ canceled: false, paths: ["D:/font.otf"] })
    .mockResolvedValueOnce({ canceled: false, paths: ["D:/terms.json"] });
  for (const key of ["project", "font", "terms"]) await click(key);
  api.mockResolvedValueOnce({
    processed: 42,
    conflicts: [{ source: "Door", translations: [{ text: "Gate", at: "#5" }] }],
    terminology: [{ source: "A", expected: "B", at: "#8" }],
    missing_glyphs: [{ character: "X", code: "U+0058", at: "#1" }],
  });
  await click("run_review");
  expect(api).toHaveBeenCalledWith("/api/toolbox/vn/review", {
    project: "D:/Novel.lg",
    font: "D:/font.otf",
    terms: "D:/terms.json",
  });
  await click("inspect");
  await click("review");
  for (const text of ["Gate", "#8", "U+0058"]) expect(container.textContent).toContain(text);
});

it("shows the exact paths, permits cancel and restores without a patch selection", async () => {
  await click("patches");
  expect(button("install").disabled).toBe(true);
  const game = "D:/Game/data.xp3",
    patch = "D:/export/Game/data.xp3";
  source
    .mockResolvedValueOnce({ canceled: false, paths: [game] })
    .mockResolvedValueOnce({ canceled: false, paths: [patch] });
  await click("game");
  await click("restore");
  await act(async () =>
    container.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')[1]!.click(),
  );
  expect(api).not.toHaveBeenCalled();
  await click("patch");
  await click("install");
  const dialog = container.querySelector('[role="dialog"]')!;
  expect(dialog.textContent).toContain(game);
  expect(dialog.textContent).toContain(patch);
  expect(api).not.toHaveBeenCalled();
  api.mockResolvedValueOnce({ installed: game, backup: game + ".lg-backup" });
  await act(async () => dialog.querySelector("button")!.click());
  expect(api).toHaveBeenCalledWith("/api/toolbox/vn/patch", {
    action: "install",
    game,
    patch,
    confirmed: true,
  });
  expect(container.textContent).toContain(game + ".lg-backup");
  await click("restore");
  api.mockResolvedValueOnce({ restored: game });
  await act(async () =>
    container.querySelector<HTMLButtonElement>('[role="dialog"] button')!.click(),
  );
  expect(api).toHaveBeenLastCalledWith("/api/toolbox/vn/patch", {
    action: "restore",
    game,
    confirmed: true,
  });
  expect(container.textContent).toContain("toolbox_page.vn.restored");
});
