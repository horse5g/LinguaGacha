import type { DialogueTextbox } from "./proofreading/proofreading-types";
export type OverflowRow = {
  at: string;
  engine: string;
  text: string;
  alternative?: string;
  textbox?: DialogueTextbox;
};
export type GameInspection = {
  engines: string[];
  fonts: string[];
  files: {
    file: string;
    status: "readable" | "no dialogue" | "failed" | "unsupported";
    engine?: string;
    candidate?: string;
    issue?: string;
    rows?: number;
    roles?: Record<string, number>;
    skipped?: string[];
    filter?: string;
    profile?: number;
    method?: string;
    key_available?: boolean;
  }[];
};
export type TranslationReview = {
  processed: number;
  conflicts: { role: string; source: string; translations: { text: string; at: string }[] }[];
  terminology: { source: string; expected: string; at: string }[];
  missing_glyphs: { character: string; code: string; at: string }[] | null;
};
export type PatchResult = { installed: string; backup: string } | { restored: string };
