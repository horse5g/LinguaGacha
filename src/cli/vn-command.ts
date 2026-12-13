import path from "node:path";
import { default_native_fs as fs } from "../native/native-fs";
import { resolve_app_resources } from "../native/app-resources";
import { is_json_record } from "../domain/json";
import { configure_scene_tools } from "../backend/file/visual-novel/scene-tools";
import { install_patch, restore_patch } from "../backend/file/visual-novel/patch-output";
import { font_coverage } from "../backend/file/visual-novel/font-coverage";
import { review_project } from "../backend/file/visual-novel/review";
import { CLIUsageError } from "./cli-parser";

const usage = [
  "vn inspect <game-folder>",
  "vn review <project.lg> [--font <font.ttf|font.otf>] [--terms <terms.json>]",
  "vn install <export-folder> <relative-patch-path> <original-archive>",
  "vn uninstall <installed-archive>",
].join("\n");

export async function run_vn(args: string[], app_root: string) {
  const [command, input, ...options] = args;
  if (!command || args.includes("--help")) return usage;
  if (!input) throw new CLIUsageError(usage);
  const file = path.resolve(input);
  if (command === "inspect" && !options.length) {
    const { app } = await import("electron");
    configure_scene_tools(
      resolve_app_resources({
        packaged: app.isPackaged,
        resourcesPath: process.resourcesPath,
        projectRoot: app_root,
      }).binDirectory,
    );
    const { inspect_game } = await import("../backend/file/visual-novel/inspect");
    return JSON.stringify(await inspect_game(file), null, 2);
  }
  if (command === "review") {
    let font: string | undefined, glossary: string | undefined;
    for (let i = 0; i < options.length; i += 2) {
      const value = options[i + 1];
      if (!value) throw new CLIUsageError(usage);
      if (options[i] === "--font" && !font) font = value;
      else if (options[i] === "--terms" && !glossary) glossary = value;
      else throw new CLIUsageError(usage);
    }
    const terms: [string, string][] = [];
    if (glossary) {
      const data: unknown = JSON.parse(fs.read_text_file(glossary));
      if (!is_json_record(data)) throw new CLIUsageError("Expected a JSON dictionary");
      for (const [source, target] of Object.entries(data)) {
        if (!source || typeof target !== "string" || !target)
          throw new CLIUsageError("Expected nonempty source and target terms");
        terms.push([source, target]);
      }
    }
    const coverage = font ? font_coverage(fs.read_file(font)) : undefined;
    return JSON.stringify(await review_project(file, coverage, terms), null, 2);
  }
  if (
    command === "install" &&
    options.length === 2 &&
    options[0] &&
    options[1] &&
    !path.isAbsolute(options[0])
  )
    return JSON.stringify(install_patch(fs, file, options[0], path.resolve(options[1])));
  if ((command === "uninstall" || command === "restore") && !options.length)
    return JSON.stringify(restore_patch(fs, file));
  throw new CLIUsageError(usage);
}
