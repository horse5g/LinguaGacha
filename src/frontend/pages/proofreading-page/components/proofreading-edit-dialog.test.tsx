import { act, type ComponentProps, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { rememberFont } from "../session-font";
import { preferenceKey } from "../dialogue-boundary";
import { ProofreadingEditDialog } from "@frontend/pages/proofreading-page/components/proofreading-edit-dialog";
import type { ProofreadingItem } from "@shared/proofreading/proofreading-types";
import type { ProofreadingDialogState } from "@frontend/pages/proofreading-page/proofreading-page-ui-types";

vi.mock("@frontend/app/locale/locale-context", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));
vi.mock("@frontend/widgets/app-editor/app-editor", () => ({
  AppEditor: (props: {
    value: string;
    aria_label: string;
    variant?: "document" | "field" | "viewer";
    read_only?: boolean;
    aria_invalid?: boolean;
    marks?: Array<{ start: number; end: number; tone: "success" | "warning"; tooltip?: string }>;
    on_change?: (next_value: string) => void;
  }) => (
    <div className={props.variant === "field" ? "app-editor app-editor--field" : "app-editor"}>
      <textarea
        aria-label={props.aria_label}
        aria-invalid={props.aria_invalid === true ? true : undefined}
        readOnly={props.variant === "viewer" || props.read_only}
        value={props.value}
        onChange={(e) => props.on_change?.(e.currentTarget.value)}
      />
      {(props.marks ?? []).map((m, i) => (
        <span key={i} className="app-text-mark" data-tone={m.tone} title={m.tooltip}>
          {props.value.slice(m.start, m.end)}
        </span>
      ))}
    </div>
  ),
}));
vi.mock("@frontend/widgets/app-dropdown-menu", () => ({
  AppDropdownMenu: (p: { children: ReactNode }) => <div>{p.children}</div>,
  AppDropdownMenuContent: (p: { children: ReactNode }) => <div>{p.children}</div>,
  AppDropdownMenuGroup: (p: { children: ReactNode }) => <div>{p.children}</div>,
  AppDropdownMenuItem: (p: { children: ReactNode }) => <button>{p.children}</button>,
  AppDropdownMenuTrigger: (p: { children?: ReactNode; render?: ReactNode }) => (
    <>{p.render ?? p.children}</>
  ),
}));
vi.mock("@frontend/widgets/tooltip", () => ({
  Tooltip: (p: { children?: ReactNode; render?: ReactNode }) => <>{p.render ?? p.children}</>,
  TooltipContent: (p: { children: ReactNode }) => <div data-test-tooltip>{p.children}</div>,
  TooltipTrigger: (p: { children?: ReactNode; render?: ReactNode }) => (
    <>{p.render ?? p.children}</>
  ),
}));

function make_item(overrides: Partial<ProofreadingItem> = {}): ProofreadingItem {
  return {
    item_id: 1,
    file_path: "chapter01.txt",
    internal_file_path: null,
    row_number: 1,
    src: "魔法と美優",
    dst: "Magic 和美1优",
    name_src: null,
    name_dst: null,
    status: "PROCESSED",
    warnings: [{ code: "GLOSSARY", target_field: "dst" }],
    glossary_applications: [
      {
        entry_id: "magic",
        src: "魔法",
        dst: "Magic",
        case_sensitive: false,
        fields: [{ source_field: "src", target_field: "dst", applied: true }],
      },
      {
        entry_id: "miyu",
        src: "美優",
        dst: "美优",
        case_sensitive: false,
        fields: [{ source_field: "src", target_field: "dst", applied: false }],
      },
    ],
    ...overrides,
  };
}

function make_state(overrides: Partial<ProofreadingDialogState> = {}): ProofreadingDialogState {
  return {
    open: true,
    target_row_id: "1",
    draft_item: { dst: "Magic 和美1优", name_dst: "" },
    pending: false,
    view: { kind: "edit" },
    ...overrides,
  };
}

describe("ProofreadingEditDialog", () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  afterEach(async () => {
    if (root) await act(async () => root?.unmount());
    localStorage.removeItem(preferenceKey("example.lg", "KIRIKIRI"));
    vi.unstubAllGlobals();
    container?.remove();
    container = null;
    root = null;
  });

  async function render_dialog(
    props: Partial<ComponentProps<typeof ProofreadingEditDialog>> = {},
  ): Promise<HTMLDivElement> {
    if (!container) {
      container = document.body.appendChild(document.createElement("div"));
      root = createRoot(container);
    }
    await act(async () => {
      root?.render(
        <ProofreadingEditDialog
          project="example.lg"
          state={make_state()}
          item={make_item()}
          readonly={false}
          on_change={() => {}}
          on_save={async () => {}}
          on_close={() => {}}
          on_open_view={async () => {}}
          on_return_to_edit={() => {}}
          on_open_context_item={async () => {}}
          on_request_retranslate={() => {}}
          on_request_clear_translation={() => {}}
          on_request_set_translation_status={() => {}}
          {...props}
        />,
      );
    });
    return document.querySelector<HTMLDivElement>('[role="dialog"]')!;
  }

  const dialogue = { engine: "KIRIKIRI", scene: "intro.ks", label: "", target: "" };
  const key = preferenceKey("example.lg", dialogue.engine);
  async function clickBoundary(action: string) {
    const button = Array.from(document.querySelectorAll("button")).find((element) =>
      element.textContent?.includes("proofreading_page.boundary." + action),
    );
    expect(button, action).toBeDefined();
    await act(async () => {
      button!.click();
    });
  }

  it("draws in game pixels, applies warnings only to this project and leaves the translation untouched", async () => {
    const item = make_item({ dialogue });
    const on_save = vi.fn(async () => {});
    const dialog = await render_dialog({ item, on_save });
    await clickBoundary("setup");
    const stage = document.querySelector<HTMLElement>(".vn-stage")!;
    vi.spyOn(stage, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 640,
      height: 360,
    } as DOMRect);
    Object.defineProperty(stage, "setPointerCapture", { value: vi.fn() });
    async function pointer(type: string, clientX: number, clientY: number) {
      const event = new MouseEvent(type, { bubbles: true, clientX, clientY });
      Object.defineProperty(event, "pointerId", { value: 1 });
      await act(async () => {
        stage.dispatchEvent(event);
      });
    }
    await pointer("pointerdown", 40, 40);
    await pointer("pointermove", 340, 100);
    await pointer("pointerup", 340, 100);
    expect(stage.querySelector<HTMLElement>(".vn-draft")!.style.width).toBe("600px");
    expect(localStorage.getItem(key)).toBeNull();
    await clickBoundary("save");
    expect(on_save).not.toHaveBeenCalled();
    expect(document.querySelector(".vn-stage")).toBeNull();
    expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject({
      region: { x: 80, y: 80, width: 600, height: 120 },
    });
    Object.defineProperty(dialog.querySelector(".vn-draft")!, "scrollHeight", { value: 121 });
    await render_dialog({
      item,
      state: make_state({ draft_item: { dst: "Updated", name_dst: "" } }),
    });
    expect(dialog.textContent).toContain("proofreading_page.fields.dialogue_overflow");
    const width = () => dialog.querySelector<HTMLElement>(".vn-draft")!.style.width;
    await render_dialog({ item, project: "other.lg" });
    expect(width()).toBe("");
    await render_dialog({ item });
    expect(width()).toBe("600px");
    await clickBoundary("setup");
    await clickBoundary("disable");
    expect(width()).toBe("");
  });

  it("loads only loose game fonts and uses the selected face for the saved preview", async () => {
    const item = make_item({ dialogue });
    const dialog = await render_dialog({ item });
    await clickBoundary("setup");
    const fonts = { add: vi.fn(), delete: vi.fn() };
    const descriptor = Object.getOwnPropertyDescriptor(document, "fonts");
    Object.defineProperty(document, "fonts", { configurable: true, value: fonts });
    vi.stubGlobal(
      "FontFace",
      class {
        family = "TestFace";
        async load() {
          return this;
        }
      },
    );
    try {
      const picker = document.querySelector<HTMLInputElement>("input[webkitdirectory]")!;
      const font = new File(["font"], "story.ttf");
      Object.defineProperty(font, "arrayBuffer", { value: async () => new ArrayBuffer(4) });
      Object.defineProperty(picker, "files", { value: [font, new File(["data"], "story.arc")] });
      await act(async () => {
        picker.dispatchEvent(new Event("change", { bubbles: true }));
      });
      expect(fonts.add).toHaveBeenCalledOnce();
      await clickBoundary("save");
      expect(dialog.querySelector<HTMLElement>(".vn-draft")!.style.fontFamily).toBe("TestFace");
      expect(localStorage.getItem(key)).not.toContain("story.ttf");
    } finally {
      rememberFont(key, undefined);
      if (descriptor) Object.defineProperty(document, "fonts", descriptor);
      else Reflect.deleteProperty(document, "fonts");
    }
  });

  it("rescales each typed screen dimension without compounding rounding errors", async () => {
    await render_dialog({ item: make_item({ dialogue }) });
    await clickBoundary("setup");
    const inputs = document.querySelectorAll<HTMLInputElement>(".vn-dimensions input");
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    for (const n of ["1", "19", "192", "1920"]) {
      await act(async () => {
        set.call(inputs[0], n);
        inputs[0]!.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }
    expect(inputs[4]!.value).toBe("1440");
    await clickBoundary("save");
    expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject({
      frame: { width: 1920 },
      region: { x: 240, width: 1440 },
    });
  });

  it("discards pending settings when the overlay is canceled", async () => {
    const on_close = vi.fn();
    const dialog = await render_dialog({ item: make_item({ dialogue }), on_close });
    await clickBoundary("setup");
    const popup = document.querySelector(".vn-calibration")!.closest('[role="dialog"]')!;
    const cancel = Array.from(popup.querySelectorAll("button")).find((button) =>
      button.textContent?.includes("app.action.cancel"),
    )!;
    await act(async () => {
      cancel.click();
    });
    expect(document.querySelector(".vn-stage")).toBeNull();
    expect(on_close).not.toHaveBeenCalled();
    expect(localStorage.getItem(key)).toBeNull();
    expect(dialog.querySelector<HTMLElement>(".vn-draft")!.style.width).toBe("");
  });

  it("scales a temporary screenshot and restores patch defaults", async () => {
    const revoke = vi.fn();
    vi.stubGlobal(
      "URL",
      class extends URL {
        static override createObjectURL = () => "blob:preview";
        static override revokeObjectURL = revoke;
      },
    );
    const item = make_item({
      dialogue: { ...dialogue, textbox: { width: 480, lines: 2, font_size: 20 } },
    });
    const dialog = await render_dialog({ item });
    await clickBoundary("setup");
    const input = document.querySelector<HTMLInputElement>('.vn-toolbar input[type="file"]')!;
    Object.defineProperty(input, "files", {
      value: [new File(["fixture"], "screen.png", { type: "image/png" })],
    });
    await act(async () => {
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const img = document.querySelector<HTMLImageElement>(".vn-stage img")!;
    Object.defineProperties(img, { naturalWidth: { value: 1920 }, naturalHeight: { value: 1080 } });
    await act(async () => {
      img.dispatchEvent(new Event("load"));
    });
    await clickBoundary("save");
    expect(revoke).toHaveBeenCalledWith("blob:preview");
    expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject({
      frame: { width: 1920, height: 1080 },
    });
    expect(localStorage.getItem(key)).not.toContain("screen.png");
    await clickBoundary("setup");
    await clickBoundary("disable");
    expect(dialog.querySelector<HTMLElement>(".vn-draft")!.style.width).toBe("");
    await clickBoundary("setup");
    await clickBoundary("automatic");
    expect(localStorage.getItem(key)).toBeNull();
    expect(dialog.querySelector<HTMLElement>(".vn-draft")!.style.width).toBe("480px");
  });

  it("only checks overflow for game-specific textboxes and clears stale warnings", async () => {
    const item = make_item({
      dialogue: { engine: "KIRIKIRI", scene: "intro.ks", label: "*home", target: "" },
    });
    const dialog = await render_dialog({ item });
    const box = dialog.querySelector<HTMLElement>(".proofreading-page__preview-box")!;
    expect(box.textContent).toBe(item.dst);
    expect(dialog.textContent).toContain("intro.ks | *home");

    let height = 80;
    Object.defineProperty(box.querySelector(".vn-draft")!, "scrollHeight", { get: () => height });
    const draft = (dst: string, item_override = item) =>
      render_dialog({
        item: item_override,
        state: make_state({ draft_item: { dst, name_dst: "Aya" } }),
      });
    await draft("One\nTwo\nThree\nFour");
    expect(dialog.textContent).toContain("Aya");
    expect(dialog.textContent).not.toContain("proofreading_page.fields.dialogue_overflow");
    const patched = make_item({
      dialogue: { ...item.dialogue!, textbox: { width: 480, lines: 2, font_size: 20 } },
    });
    await draft("One\nTwo\nThree\nFour", patched);
    expect(dialog.textContent).toContain("proofreading_page.fields.dialogue_overflow");
    height = 60;
    await draft("Short", patched);
    expect(box.textContent).toBe("Short");
    expect(dialog.textContent).not.toContain("proofreading_page.fields.dialogue_overflow");
    await render_dialog();
    expect(dialog.querySelector(".proofreading-page__preview-box")).toBeNull();
  });

  it("保存按钮随草稿差异启用、姓名字段按需显示与跟随只读、保存中拦截 Escape", async () => {
    const on_save = vi.fn(async () => {});
    const on_change = vi.fn();
    const on_close = vi.fn();

    // 无姓名时不渲染姓名字段；无差异时保存禁用
    const rendered = await render_dialog({
      item: make_item({ file_path: "game.epub", internal_file_path: "data/Actors.json" }),
      on_save,
      on_close,
    });
    expect(rendered.querySelector(".proofreading-page__dialog-file-path")?.textContent).toBe(
      "game.epub | data/Actors.json",
    );
    expect(rendered.querySelectorAll(".app-editor--field textarea")).toHaveLength(0);
    const save_btn = () =>
      [...rendered.querySelectorAll("button")].find((b) =>
        b.textContent?.includes("app.action.save"),
      )!;
    expect(save_btn().disabled).toBe(true);

    // 修改正文启用保存；有姓名时可编辑并提交草稿；只读态保持可聚焦
    const named_item = make_item({ name_src: "Alice", name_dst: "旧译名" });
    await render_dialog({
      item: named_item,
      state: make_state({ draft_item: { dst: "修改正文", name_dst: "旧译名" } }),
      on_change,
      on_save,
      on_close,
    });
    expect(save_btn().disabled).toBe(false);
    const [src_name, dst_name] = rendered.querySelectorAll<HTMLTextAreaElement>(
      ".app-editor--field textarea",
    );
    expect(src_name!.readOnly).toBe(true);
    expect(dst_name!.readOnly).toBe(false);
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(
        dst_name,
        "新译名",
      );
      dst_name!.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(on_change).toHaveBeenCalledWith({ name_dst: "新译名" });

    // pending 时拦截 Escape，空闲时放行；readonly 时姓名框只读不禁用
    await render_dialog({
      item: named_item,
      state: make_state({ pending: true }),
      readonly: true,
      on_close,
    });
    expect(dst_name!.readOnly).toBe(true);
    expect(dst_name!.disabled).toBe(false);
    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(on_close).not.toHaveBeenCalled();

    await render_dialog({ on_close });
    act(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    expect(on_close).toHaveBeenCalledOnce();
  });

  it("术语提示按缺失/已应用分组、正文与姓名跨字段去重并随草稿实时刷新标记", async () => {
    const rendered = await render_dialog({
      item: make_item({
        src: "Alice",
        dst: "艾丽丝",
        name_src: "Alice",
        name_dst: "旧译名",
        status: "NONE",
        warnings: [],
        glossary_applications: [
          {
            entry_id: "alice",
            src: "Alice",
            dst: "艾丽丝",
            case_sensitive: false,
            fields: [
              { source_field: "src", target_field: "dst", applied: true },
              { source_field: "name_src", target_field: "name_dst", applied: false },
            ],
          },
        ],
      }),
      state: make_state({ draft_item: { dst: "艾丽丝", name_dst: "旧译名" } }),
    });
    const strip = rendered.querySelector(".proofreading-page__dialog-status-strip")!;
    expect(strip.textContent).toContain("proofreading_page.glossary.partial");
    expect([...strip.querySelectorAll("li")].map((n) => n.textContent)).toEqual([
      "Alice -> 艾丽丝",
    ]);
    const [src_name, dst_name] = rendered.querySelectorAll<HTMLTextAreaElement>(
      ".app-editor--field textarea",
    );
    expect(src_name!.getAttribute("aria-invalid")).toBe("true");
    expect(dst_name!.getAttribute("aria-invalid")).toBe("true");

    // 草稿修正后转为已应用且清除 invalid 标记
    await render_dialog({
      item: make_item({
        src: "Alice",
        dst: "艾丽丝",
        name_src: "Alice",
        name_dst: "旧译名",
        glossary_applications: [
          {
            entry_id: "alice",
            src: "Alice",
            dst: "艾丽丝",
            case_sensitive: false,
            fields: [
              { source_field: "src", target_field: "dst", applied: true },
              { source_field: "name_src", target_field: "name_dst", applied: false },
            ],
          },
        ],
      }),
      state: make_state({ draft_item: { dst: "艾丽丝", name_dst: "艾丽丝" } }),
    });
    expect(strip.textContent).toContain("proofreading_page.glossary.applied");
    expect(dst_name!.getAttribute("aria-invalid")).toBeNull();
  });

  it("残留与保护片段跨字段合并去重、省略空组，无证据警告不建立提示", async () => {
    const rendered = await render_dialog({
      item: make_item({
        glossary_applications: [],
        warnings: [
          { code: "FOREIGN_CHAR_RESIDUE", target_field: "dst", fragments: ["か\u3099", "OpenAI"] },
          {
            code: "FOREIGN_CHAR_RESIDUE",
            target_field: "name_dst",
            fragments: ["OpenAI", "アリス"],
          },
          {
            code: "TEXT_PRESERVE",
            target_field: "dst",
            source_fragments: ["{PLAYER}"],
            translation_fragments: ["{PLAYER2}"],
          },
          {
            code: "TEXT_PRESERVE",
            target_field: "name_dst",
            source_fragments: ["{PLAYER}"],
            translation_fragments: ["{NAME}"],
          },
        ],
      }),
    });
    const badges = [...rendered.querySelectorAll(".proofreading-page__dialog-status-badge-wrap")];
    expect([...badges[0]!.querySelectorAll("li")].map((n) => n.textContent)).toEqual([
      "か\u3099",
      "OpenAI",
      "アリス",
    ]);
    expect(
      [...badges[1]!.querySelectorAll("section")].map((g) =>
        [...g.querySelectorAll("li")].map((n) => n.textContent),
      ),
    ).toEqual([["{PLAYER}"], ["{PLAYER2}", "{NAME}"]]);

    await render_dialog({
      item: make_item({
        glossary_applications: [],
        warnings: [
          { code: "SIMILARITY", target_field: "dst" },
          { code: "FOREIGN_CHAR_RESIDUE", target_field: "dst", fragments: [] },
        ],
      }),
    });
    expect(
      rendered.querySelector(".proofreading-page__dialog-status-strip [data-test-tooltip]"),
    ).toBeNull();
  });

  it.each(["context", "raw-data"] as const)(
    "%s 子视图复用弹窗、返回恢复焦点与选区，Escape 返回而非关闭",
    async (kind) => {
      const on_open_view = vi.fn(async () => {});
      const on_return_to_edit = vi.fn();
      const on_close = vi.fn();
      const state = make_state({ draft_item: { dst: "未保存草稿", name_dst: "" } });
      const rendered = await render_dialog({
        state,
        readonly: true,
        on_open_view,
        on_close,
        on_return_to_edit,
      });

      const label =
        kind === "context"
          ? "proofreading_page.action.view_context"
          : "proofreading_page.action.raw_data";
      const trigger = [...rendered.querySelectorAll<HTMLButtonElement>("button")].find((b) =>
        b.textContent?.includes(label),
      )!;
      const editor = rendered.querySelector<HTMLTextAreaElement>(
        "textarea[aria-label='proofreading_page.fields.translation']",
      )!;
      editor.setSelectionRange(1, 3);
      act(() => {
        trigger.focus();
        trigger.click();
      });
      expect(on_open_view).toHaveBeenCalledWith(kind);

      await render_dialog({
        state: { ...state, view: { kind, status: "loading" } },
        on_return_to_edit,
      });
      expect(
        rendered.querySelector(".proofreading-page__dialog-form")?.hasAttribute("hidden"),
      ).toBe(true);

      const back = [...rendered.querySelectorAll<HTMLButtonElement>("button")].find((b) =>
        b.textContent?.includes("proofreading_page.action.back"),
      )!;
      act(() => back.click());
      expect(on_return_to_edit).toHaveBeenCalledOnce();

      await render_dialog({ state, on_return_to_edit });
      expect(document.activeElement).toBe(trigger);
      expect([editor.selectionStart, editor.selectionEnd]).toEqual([1, 3]);

      await render_dialog({
        state: {
          ...state,
          view:
            kind === "raw-data"
              ? { kind: "raw-data", status: "ready", text: '{"id":1}' }
              : { kind, status: "error" },
        },
        on_return_to_edit,
        on_close,
      });
      if (kind === "raw-data") {
        const raw = rendered.querySelector<HTMLTextAreaElement>(
          "textarea[aria-label='proofreading_page.action.raw_data']",
        )!;
        expect(raw.value).toBe('{"id":1}');
        expect(raw.readOnly).toBe(true);
      }
      act(() => {
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      });
      expect(on_return_to_edit).toHaveBeenCalledTimes(2);
      expect(on_close).not.toHaveBeenCalled();
    },
  );
});
