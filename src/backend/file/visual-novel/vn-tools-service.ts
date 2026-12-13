import path from "node:path";
import { read_patch_textbox } from "./textbox";
import type { OverflowRow } from "../../../shared/vn-tools";
import { read_json_record, type JsonRecord } from "../../../domain/json";
import { default_native_fs as fs } from "../../../native/native-fs";
import { AppError } from "../../../shared/error";
import type { PatchResult } from "../../../shared/vn-tools";
import type { GameDirectoryOperations } from "../shared/game/game-directory-operations";
import { inspect_game } from "./inspect";
import { ReviewInputError, review_files } from "./review";
import { install_selected_patch, restore_patch } from "./patch-output";

function input(value: unknown, pattern?: RegExp) {
  if (
    typeof value !== "string" ||
    !path.isAbsolute(value) ||
    value.includes("\0") ||
    (pattern && !pattern.test(value))
  )
    throw new AppError("request.validation_failed");
  return path.resolve(value);
}

export class VnToolsService {
  constructor(private readonly directories: GameDirectoryOperations) {}
  async inspect(body: JsonRecord) {
    const folder = input(body.folder);
    return this.directories.run([folder], (signal) => inspect_game(folder, signal));
  }
  async overflow(body: JsonRecord) {
    const project = input(body.project, /\.lg$/iu);
    try {
      const { read_vn_items } = await import("../../database/vn-review");
      const result: OverflowRow[] = [];
      const groups = new Map<string, OverflowRow[]>();

      for (const item of read_vn_items(project)) {
        if (item.status !== "PROCESSED" || !item.dst) continue;
        const textbox = read_patch_textbox(read_json_record(item.extra_field)["game_patch"]);
        result.push({
          at: [item.file_path, item.tag, "#" + (item.row + 1)].filter(Boolean).join(" / "),
          engine: item.file_type,
          text: item.dst,
          ...(textbox && { textbox }),
        });
        if (item.src && item.dst.trim()) {
          const key = JSON.stringify([
            item.file_type,
            item.name_src,
            item.src,
            read_json_record(item.extra_field)["kind"],
          ]);
          const group = groups.get(key) ?? [];
          group.push(result[result.length - 1]!);
          groups.set(key, group);
        }
      }
      for (const group of groups.values()) {
        if (group.length < 2) continue;
        const shortest = group.reduce((a, b) => (a.text.length <= b.text.length ? a : b));
        for (const row of group)
          if (shortest.text.length < row.text.length) row.alternative = shortest.text;
      }
      return result;
    } catch (cause) {
      throw new AppError("file.parse_failed", { cause, public_details: { file: project } });
    }
  }
  async review(body: JsonRecord) {
    const project = input(body.project, /\.lg$/iu);
    const font = body.font == null ? undefined : input(body.font, /\.(?:ttf|otf)$/iu);
    const terms = body.terms == null ? undefined : input(body.terms, /\.json$/iu);
    try {
      return await review_files(project, font, terms);
    } catch (cause) {
      const file = cause instanceof ReviewInputError ? cause.file : project;
      throw new AppError("file.parse_failed", { cause, public_details: { file } });
    }
  }
  async patch(body: JsonRecord): Promise<PatchResult> {
    if (body.confirmed !== true || (body.action !== "install" && body.action !== "restore"))
      throw new AppError("request.validation_failed");
    const game = input(body.game);
    const patch = body.action === "install" ? input(body.patch) : undefined;
    return this.directories.run([path.dirname(game)], async () => {
      try {
        return patch ? install_selected_patch(fs, patch, game) : restore_patch(fs, game);
      } catch (cause) {
        throw new AppError("file.invalid_structure", { cause, public_details: { file: game } });
      }
    });
  }
}
