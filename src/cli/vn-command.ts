import path from "node:path";
import { default_native_fs as fs } from "../native/native-fs";
import { resolve_app_resources } from "../native/app-resources";
import { configure_scene_tools } from "../backend/file/visual-novel/scene-tools";
import { install_patch, restore_patch } from "../backend/file/visual-novel/patch-output";
import { InvalidTermsError, review_files } from "../backend/file/visual-novel/review";
import { CLIUsageError } from "./cli-parser";

const usage = [
  "vn migrate <translated.lg> <updated.lg> <new.lg>",
  "vn compare <old-folder> <new-folder>",
  "vn snapshot <game-folder> <new.json>",
  "vn updates <snapshot.json> <game-folder>",
  "vn font-patch <game-folder> <relative-font> <replacement> <export-folder>",
  "vn bundle <export-folder> <new-folder> [previous-export]",
  "vn apply <bundle> <game-folder>",
  "vn revert <bundle> <game-folder>",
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
  if (
    command === "migrate" &&
    options.length === 2 &&
    [input, ...options].every((value) => /\.lg$/iu.test(value))
  ) {
    const { migrateVn } = await import("../backend/file/visual-novel/migration");
    return JSON.stringify(
      await migrateVn(file, path.resolve(options[0]!), path.resolve(options[1]!)),
    );
  }
  if (
    ["compare", "snapshot", "updates", "font-patch", "bundle", "apply", "revert"].includes(command)
  ) {
    const kit = await import("../backend/file/visual-novel/patch-kit");
    if (options.some((value) => !value)) throw new CLIUsageError(usage);
    const paths = options.map((value) => path.resolve(value));
    if (command === "font-patch" && options.length === 3)
      return JSON.stringify(kit.fontPatch(file, options[0]!, paths[1]!, paths[2]!));
    if (command === "bundle" && (paths.length === 1 || paths.length === 2))
      return JSON.stringify(await kit.bundle(file, paths[0]!, paths[1]));
    if (paths.length !== 1) throw new CLIUsageError(usage);
    const other = paths[0]!;
    if (command === "compare") return JSON.stringify(await kit.compareFolders(file, other));
    if (command === "snapshot") return JSON.stringify(await kit.snapshot(file, other));
    if (command === "updates") return JSON.stringify(await kit.updates(file, other));
    if (command === "apply" || command === "revert")
      return JSON.stringify(kit.applyBundle(file, other, command === "revert"));
    throw new CLIUsageError(usage);
  }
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
    try {
      return JSON.stringify(await review_files(file, font, glossary), null, 2);
    } catch (error) {
      if (error instanceof InvalidTermsError) throw new CLIUsageError(error.message);
      throw error;
    }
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
