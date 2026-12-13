import assert from "node:assert/strict";
import { Database } from "node:sqlite";
import { cp, mkdtemp, writeFile, rm } from "node:fs/promises";
import { createPackageWithOptions } from "@electron/asar";
import { loadConfigFromFile, MainConfigFactory } from "electron-vite";
import { build } from "vite";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BackendWorkerExecution } from "./backend/worker/worker-execution";
import { run_electron_app, run_electron_node } from "./test/electron-fixture";

const original_argv = process.argv;
const original_exit_code = process.exitCode;
const original_exec_path = Object.getOwnPropertyDescriptor(process, "execPath");
let exit_codes: Array<string | number | null | undefined> = [];

beforeEach(() => {
  vi.resetModules();
  exit_codes = [];
  vi.spyOn(process, "exit").mockImplementation((code) => {
    exit_codes.push(code);
    return undefined as never;
  });
});

afterEach(() => {
  process.argv = original_argv;
  process.exitCode = original_exit_code;
  if (original_exec_path !== undefined)
    Object.defineProperty(process, "execPath", original_exec_path);
  vi.resetModules();
  vi.restoreAllMocks();
});

describe("产品统一入口", () => {
  it("区分发布/开发态 --cli 与 GUI 分发，且语言配置先于入口加载", async () => {
    const run_case = async (execPath: string, argv: string[]) => {
      vi.resetModules();
      exit_codes = [];
      const calls = {
        cli: [] as Array<{
          argv: string[];
          appRoot: string;
          workerExecution: BackendWorkerExecution;
        }>,
        gui: [] as Array<{ desktopBundleDir: string; backendRuntimeWorkerEntryUrl: URL }>,
        startup: [] as string[],
      };
      vi.doMock("./native/app-locale", () => ({
        configure_app_locale: () => calls.startup.push("locale"),
      }));
      vi.doMock("./cli/cli-entry", () => {
        calls.startup.push("cli:load");
        return {
          run_cli_entry: async (
            args: string[],
            appRoot: string,
            workerExecution: BackendWorkerExecution,
          ) => {
            calls.cli.push({ argv: args, appRoot, workerExecution });
            return 0;
          },
        };
      });
      vi.doMock("./gui/gui-entry", () => {
        calls.startup.push("gui:load");
        return {
          run_gui_entry: (opts: {
            desktopBundleDir: string;
            backendRuntimeWorkerEntryUrl: URL;
          }) => {
            calls.gui.push(opts);
          },
        };
      });
      Object.defineProperty(process, "execPath", { configurable: true, value: execPath });
      process.argv = argv;
      await import("./index");
      await vi.waitFor(() => expect(calls.cli.length + calls.gui.length).toBe(1));
      return calls;
    };

    using temp_root = fs.mkdtempDisposableSync(path.join(os.tmpdir(), "linguagacha-entry-"));
    const app_exe = path.join(temp_root.path, "app.exe");
    fs.writeFileSync(path.join(temp_root.path, "version.txt"), "1.2.3", "utf-8");
    const prod_cli = await run_case(app_exe, [app_exe, "--cli", "translate", "--help"]);
    expect(prod_cli.cli[0]).toMatchObject({
      argv: ["translate", "--help"],
      appRoot: temp_root.path,
      workerExecution: { kind: "worker_threads" },
    });
    expect(prod_cli.startup).toEqual(["locale", "cli:load"]);
    expect(exit_codes).toEqual([0]);

    const dev_exe = path.join(process.cwd(), "node_modules", "electron.exe");
    const dev_cli = await run_case(dev_exe, [dev_exe, process.cwd(), "--cli", "analyze", "--help"]);
    expect(dev_cli.cli[0]).toMatchObject({ argv: ["analyze", "--help"], appRoot: process.cwd() });

    const gui_exe = path.join(process.cwd(), "cli.exe");
    const gui = await run_case(gui_exe, [gui_exe]);
    expect(gui.cli).toEqual([]);
    expect(String(gui.gui[0]?.backendRuntimeWorkerEntryUrl)).toMatch(
      /\/backend-runtime-worker-entry\.js$/u,
    );
    expect(gui.startup).toEqual(["locale", "gui:load"]);
    expect(exit_codes).toEqual([]);
  });
});

it("主进程 ESM 分包均可编译，仓库外 ASAR 可启动 CLI、读取 SDK 响应并读写 Excel 规则", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "lg-release-dependencies-"));
  try {
    const loaded = await loadConfigFromFile(
      { command: "build", mode: "production" },
      "buildtools/vite/electron.vite.config.ts",
    );
    const main = loaded.config.main;
    const source = path.join(root, "应用 # 空格");
    const bundle = path.join(source, "build/dist-electron");
    const config = await new MainConfigFactory(
      {
        ...main,
        build: {
          ...main?.build,
          outDir: bundle,
          rolldownOptions: {
            ...main?.build?.rolldownOptions,
            input: {
              ...(main?.build?.rolldownOptions?.input as Record<string, string>),
              "release-probe": path.resolve("src/test/entry-build-probe.ts"),
            },
          },
        },
      },
      { logLevel: "silent" },
      {},
    ).build();
    await build(config);
    await writeFile(path.join(source, "package.json"), JSON.stringify({ type: "module" }));
    const archive = path.join(root, "app.asar");
    await createPackageWithOptions(source, archive, {});
    const packaged_bundle = path.join(archive, "build/dist-electron");
    const cli = await run_electron_app(
      path.join(packaged_bundle, "index.js"),
      ["--cli", "--help"],
      { cwd: root, timeout: 20_000 },
    );
    assert.match(cli.stdout, /--help/);
    await writeFile(path.join(root, "menu.ks"), '[glink text="Begin" storage="intro.ks"]');
    const inspection = await run_electron_app(
      path.join(packaged_bundle, "index.js"),
      ["--cli", "vn", "inspect", root],
      { cwd: root, timeout: 20_000 },
    );
    assert.match(inspection.stdout, /"choice": 1/u);
    const project = path.join(root, "review.lg");
    const db = new Database(project);
    try {
      db.exec(
        "CREATE TABLE assets(path TEXT,file_type TEXT); CREATE TABLE items(id INTEGER PRIMARY KEY,data TEXT); INSERT INTO assets VALUES('menu.ks','KIRIKIRI')",
      );
      db.prepare("INSERT INTO items(data) VALUES(?)").run(
        JSON.stringify({
          file_path: "menu.ks",
          src: "Go",
          dst: "Go\u{10ffff}",
          status: "PROCESSED",
        }),
      );
    } finally {
      db.close();
    }
    const review = await run_electron_app(
      path.join(packaged_bundle, "index.js"),
      ["--cli", "vn", "review", project, "--font", path.resolve("public/fonts/MonaspaceNeon.ttf")],
      { cwd: root, timeout: 20_000 },
    );
    assert.match(review.stdout, /U\+10FFFF/u);
    const vn = async (...args: string[]) => {
      const result = await run_electron_app(
        path.join(packaged_bundle, "index.js"),
        ["--cli", "vn", ...args],
        { cwd: root, timeout: 20_000 },
      );
      return result.stdout;
    };
    const fresh = path.join(root, "fresh.lg");
    await cp(project, fresh);
    const newer = new Database(fresh);
    try {
      newer.exec("UPDATE items SET data=json_set(data,'$.row',19,'$.dst','','$.status','NONE')");
    } finally {
      newer.close();
    }
    assert.match(
      await vn("migrate", project, fresh, path.join(root, "migrated.lg")),
      /"migrated":1/u,
    );
    const game = path.join(root, "Game");
    const font = path.join(game, "ui.ttf");
    const replacement = path.resolve("public/fonts/MonaspaceNeon.ttf");
    const output = path.join(root, "translated");
    const kit = path.join(root, "kit");
    const snapshot = path.join(root, "before.json");
    await cp(path.resolve("public/fonts/LGBaseFont-Regular.ttf"), font);
    const original = fs.readFileSync(font);
    await vn("snapshot", game, snapshot);
    await vn("font-patch", game, "ui.ttf", replacement, output);
    assert.match(await vn("compare", game, output), /"changed":\["ui.ttf"\]/u);
    await vn("bundle", output, kit);
    await vn("apply", kit, game);
    assert.ok(fs.readFileSync(font).equals(fs.readFileSync(replacement)));
    assert.match(await vn("updates", snapshot, game), /"changed":\["ui.ttf"\]/u);
    await vn("revert", kit, game);
    assert.ok(fs.readFileSync(font).equals(original));
    const provider = "builtin/providers/custom.json";
    await cp(path.resolve(provider), path.join(root, provider));
    await run_electron_node(
      ["--experimental-vm-modules", path.join(packaged_bundle, "release-probe.js")],
      { cwd: root, timeout: 20_000, allowDeployed: false },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}, 60_000);
