import { default_native_fs as fs } from "../../../native/native-fs";
import type { TranslationReview } from "../../../shared/vn-tools";
import { font_coverage } from "./font-coverage";
import type { Item } from "../../../domain/item";
import { read_json_record, is_json_record } from "../../../domain/json";

export function scene_role(item: Item) {
  const kind = read_json_record(item.extra_field)["kind"];
  if (kind === "choice") return "choice";
  if (item.file_type === "SIGLUS" && kind === "3") return "other";
  if (kind === "system") return "system";
  if (item.file_type === "SIGLUS" && kind === "2") return "speaker";
  if (item.name_src || /^[「『“"]/u.test(item.src)) return "dialogue";
  return "unnamed";
}

export function review_dialogue(
  rows: Iterable<Item>,
  covers?: (code: number) => boolean,
  terms: readonly [string, string][] = [],
) {
  const variants = new Map<string, Map<string, string>>();
  const glyphs = new Map<number, string>();
  const terminology: { at: string; source: string; expected: string }[] = [];
  let processed = 0;
  function compare(kind: string, src: string, dst: string, at: string) {
    if (!src.trim()) return;
    const key = JSON.stringify([kind, src]);
    const values = variants.get(key) ?? new Map<string, string>();
    if (!values.has(dst)) values.set(dst, at);
    variants.set(key, values);
    for (const [source, expected] of terms)
      if (src.includes(source) && !dst.includes(expected))
        terminology.push({ at, source, expected });
    if (covers)
      for (const ch of dst) {
        const code = ch.codePointAt(0)!;
        if (!/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(ch) && !glyphs.has(code)) glyphs.set(code, at);
      }
  }
  for (const item of rows) {
    const at = [item.file_path, item.tag, "#" + (item.row + 1)].filter(Boolean).join(" / ");
    if (item.name_src && (item.name_dst || item.status === "PROCESSED"))
      compare("speaker", item.name_src, item.name_dst || item.name_src, at);
    if (item.status !== "PROCESSED") continue;
    processed++;
    compare(scene_role(item), item.src, item.dst, at);
  }
  const conflicts = [];
  for (const [key, values] of variants)
    if (values.size > 1) {
      const [role, source] = JSON.parse(key) as [string, string];
      conflicts.push({
        role,
        source,
        translations: Array.from(values, ([text, at]) => ({ text, at })),
      });
    }
  const missing_glyphs = covers
    ? Array.from(glyphs)
        .filter(([code]) => !covers(code))
        .map(([code, at]) => ({
          character: String.fromCodePoint(code),
          code: "U+" + code.toString(16).toUpperCase().padStart(4, "0"),
          at,
        }))
    : null;
  return { processed, conflicts, terminology, missing_glyphs };
}

// The CLI treats invalid dictionary entries as usage errors. Preserve this
// distinction from filesystem and project failures when sharing the parser.
export class ReviewInputError extends Error {
  constructor(
    public readonly file: string,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
  }
}
export class InvalidTermsError extends ReviewInputError {}

function read_input<T>(file: string, parse: () => T): T {
  try {
    return parse();
  } catch (cause) {
    throw new ReviewInputError(file, cause instanceof Error ? cause.message : String(cause), {
      cause,
    });
  }
}

export async function review_files(
  file: string,
  font?: string,
  glossary?: string,
): Promise<TranslationReview> {
  const terms: [string, string][] = [];
  if (glossary) {
    const data: unknown = read_input(glossary, () => JSON.parse(fs.read_text_file(glossary)));
    if (!is_json_record(data)) throw new InvalidTermsError(glossary, "Expected a JSON dictionary");
    for (const [source, target] of Object.entries(data)) {
      if (!source || typeof target !== "string" || !target)
        throw new InvalidTermsError(glossary, "Expected nonempty source and target terms");
      terms.push([source, target]);
    }
  }
  const coverage = font ? read_input(font, () => font_coverage(fs.read_file(font))) : undefined;
  const { read_vn_items } = await import("../../database/vn-review");
  return review_dialogue(read_vn_items(file), coverage, terms);
}
