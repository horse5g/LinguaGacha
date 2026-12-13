import type { OverflowRow } from "@shared/vn-tools";
import { preferenceKey, parsePreference, patchRegion, type Preference } from "./dialogue-boundary";
import { sessionFont } from "./session-font";
import type { TextArea } from "./components/use-dialogue-fit";

type Issue = {
  suggestion?: string;
  row: OverflowRow;
  fit: { font: number; leading: number } | null;
};
export type Report = { checked: number; skipped: number; issues: Issue[] };
type Trial = {
  node: HTMLDivElement;
  area: TextArea;
  row: OverflowRow;
  low: number;
  high: number;
  size: number;
};
function leading(trial: Trial) {
  return Math.round((trial.area.leading * trial.size) / trial.area.font);
}
function fits({ node, area }: Trial) {
  return node.scrollHeight <= area.height && node.scrollWidth <= area.width;
}

// Batch layout reads together. Binary-search only the lines that overflow,
// keeping the configured line spacing ratio and stopping at half size.
function checkBatch(trials: Trial[], issues: Issue[]) {
  const failed = trials.filter((trial) => !fits(trial));
  const suggested = new Set<Trial>();
  for (const trial of failed)
    if (trial.row.alternative) trial.node.textContent = trial.row.alternative;
  for (const trial of failed) if (trial.row.alternative && fits(trial)) suggested.add(trial);
  for (const trial of failed) trial.node.textContent = trial.row.text;
  let pending = failed.filter((t) => t.high - t.low > 1);
  while (pending.length) {
    for (const trial of pending) {
      trial.size = Math.floor((trial.low + trial.high) / 2);
      trial.node.style.fontSize = trial.size + "px";
      trial.node.style.lineHeight = leading(trial) + "px";
    }
    for (const trial of pending) {
      if (fits(trial)) trial.low = trial.size;
      else trial.high = trial.size;
    }
    pending = pending.filter((t) => t.high - t.low > 1);
  }
  for (const trial of failed) {
    trial.size = trial.low;
    issues.push({
      row: trial.row,
      ...(suggested.has(trial) && { suggestion: trial.row.alternative! }),
      fit:
        trial.low >= Math.ceil(trial.area.font / 2)
          ? { font: trial.size, leading: leading(trial) }
          : null,
    });
  }
}
export async function scanOverflow(
  project: string,
  rows: OverflowRow[],
  host: HTMLElement,
  signal: AbortSignal,
  progress: (n: number) => void,
) {
  const prefs = new Map<string, Preference>();
  const report: Report = { checked: 0, skipped: 0, issues: [] };
  try {
    for (let i = 0; i < rows.length; i += 128) {
      signal.throwIfAborted();
      const trials: Trial[] = [];
      for (const row of rows.slice(i, i + 128)) {
        const key = preferenceKey(project, row.engine);
        if (!prefs.has(key)) prefs.set(key, parsePreference(localStorage.getItem(key)));
        const pref = prefs.get(key);
        const area =
          pref === "off"
            ? null
            : pref
              ? { ...pref.region, font: pref.font, leading: pref.leading }
              : row.textbox
                ? patchRegion(row.textbox)
                : null;
        if (!area) {
          report.skipped++;
          continue;
        }
        const node = document.createElement("div");
        node.className = "vn-draft";
        node.dir = "auto";
        node.textContent = row.text;
        Object.assign(node.style, {
          width: area.width + "px",
          fontSize: area.font + "px",
          lineHeight: area.leading + "px",
          fontFamily: sessionFont(key)?.face.family ?? "",
        });
        host.appendChild(node);
        trials.push({
          node,
          area,
          row,
          low: Math.ceil(area.font / 2) - 1,
          high: area.font,
          size: area.font,
        });
      }
      report.checked += trials.length;
      checkBatch(trials, report.issues);
      host.replaceChildren();
      progress(report.checked + report.skipped);
      if (i + 128 < rows.length)
        await new Promise<void>((done) => requestAnimationFrame(() => done()));
    }
    return report;
  } finally {
    host.replaceChildren();
  }
}
