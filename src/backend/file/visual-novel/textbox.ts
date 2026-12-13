import type { DialogueTextbox } from "../../../shared/proofreading/proofreading-types";
import { read_json_record } from "../../../domain/json";
// Only a game-specific importer can opt a row in. Codec profiles and archive names
// carry no information about the dimensions of the game's dialogue window.
export function read_patch_textbox(value: unknown): DialogueTextbox | undefined {
  const patch = read_json_record(value);
  const game = patch["game_id"];
  if (typeof game !== "string" || !game.trim()) return;
  const { width, lines, font_size } = read_json_record(patch["textbox"]);
  if (
    typeof width !== "number" ||
    typeof lines !== "number" ||
    typeof font_size !== "number" ||
    ![width, lines, font_size].every((n) => Number.isSafeInteger(n) && n > 0) ||
    width > 16384 ||
    lines > 256 ||
    font_size > 512
  )
    return;
  return { width, lines, font_size };
}
