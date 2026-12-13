import { createHash } from "node:crypto";
import { windowsInstaller } from "./windows-installer";
import path from "node:path";
import { default_native_fs as fs } from "../../../native/native-fs";
import {
  check_target,
  digest,
  patch_paths,
  regular_file,
  verify_game_file,
  write_patch,
  install_verified,
  restore_patch,
} from "./patch-output";
import { font_coverage } from "./font-coverage";

type Entry = { file: string; hash: string; original: string };
const manifest = "lg-patch.json";
const supported = /\.(?:int|arc|pfs(?:\.\d{3})?|xp3|pck|ttf|otf)$/iu;
const source = /\.(?:ks|scn|cst|ast|asb|artemis\.txt|ws2|ss|tjs|exe|dll|ini|dat)$/iu;
function resolve(root: string, file: string) {
  if (
    !file ||
    file
      .split("/")
      .some(
        (part) =>
          !part || part === ".." || part === "." || /[\\:\0]/u.test(part) || /[. ]$/u.test(part),
      )
  )
    throw new Error("Invalid relative path: " + file);
  const target = path.resolve(root, file);
  check_target(fs, root, target, file);
  return target;
}
function files(root: string, game = false) {
  const results: string[] = [];
  function visit(dir: string) {
    for (const item of fs.read_dirents(dir)) {
      const full = path.join(dir, item.name);
      if (item.isDirectory() && !item.name.startsWith(".")) visit(full);
      if (item.isFile() && (supported.test(item.name) || (game && source.test(item.name))))
        results.push(path.relative(root, full).split(path.sep).join("/"));
    }
  }
  visit(root);
  return results.sort();
}
function checksum(root: string, file: string) {
  return digest(regular_file(fs, resolve(root, file)));
}
function readEntries(file: string) {
  const rows: unknown = JSON.parse(regular_file(fs, file).toString());
  if (!Array.isArray(rows)) throw new Error("Invalid inventory");
  const seen = new Set<string>();
  return rows.map((row): Entry => {
    if (
      !row ||
      typeof row.file !== "string" ||
      ![row.hash, row.original].every((v) => typeof v === "string" && /^[a-f0-9]{64}$/u.test(v)) ||
      seen.has(row.file.toLowerCase())
    )
      throw new Error("Invalid inventory entry");
    seen.add(row.file.toLowerCase());
    return { file: row.file, hash: row.hash, original: row.original };
  });
}
function save(file: string, rows: Entry[]) {
  fs.create_file_exclusive(file);
  fs.write_file_atomic(file, JSON.stringify(rows, null, 2));
}
async function inventory(root: string) {
  const result: Entry[] = [];
  for (const file of files(root, true)) {
    const hash = createHash("sha256");
    for await (const chunk of fs.create_read_stream(resolve(root, file))) hash.update(chunk);
    const value = hash.digest("hex");
    result.push({ file, hash: value, original: value });
  }
  return result;
}
function compare(before: Entry[], after: Entry[]) {
  const old = new Map(before.map((entry) => [entry.file, entry]));
  const added: string[] = [],
    changed: string[] = [],
    unchanged: string[] = [];
  for (const entry of after) {
    const previous = old.get(entry.file);
    if (!previous) added.push(entry.file);
    else if (previous.hash !== entry.hash || previous.original !== entry.original)
      changed.push(entry.file);
    else unchanged.push(entry.file);
    old.delete(entry.file);
  }
  return { added, changed, removed: [...old.keys()], unchanged };
}
export async function snapshot(root: string, file: string) {
  const rows = await inventory(root);
  save(file, rows);
  return { file, count: rows.length };
}
export async function updates(file: string, game: string) {
  return compare(readEntries(file), await inventory(game));
}
export async function compareFolders(first: string, second: string) {
  return compare(await inventory(first), await inventory(second));
}
export function fontPatch(root: string, file: string, replacement: string, out: string) {
  file = file.split(path.sep).join("/");
  if (
    !/\.(ttf|otf)$/iu.test(file) ||
    path.extname(file).toLowerCase() !== path.extname(replacement).toLowerCase()
  )
    throw new Error("Select matching font formats");
  const original = regular_file(fs, resolve(root, file)),
    patch = regular_file(fs, replacement);
  font_coverage(original);
  font_coverage(patch);
  const target = resolve(out, file);
  if (fs.exists(target) || fs.to_identity_path(target) === fs.to_identity_path(resolve(root, file)))
    throw new Error("Choose a fresh patch destination");
  write_patch(fs, out, file, original, patch);
  return { file, original: digest(original), hash: digest(patch) };
}

// Local receipts use absolute identities. Package only verified outputs and replace
// those identities with relative paths for a bundle that can be moved to another PC.
function exported(root: string) {
  const entries: Entry[] = [];
  for (const file of files(root)) {
    const { receipt, receipts } = patch_paths(fs, root, file);
    if (!fs.exists(receipt)) continue;
    if (fs.lstat(receipts).isSymbolicLink()) throw new Error("Linked receipt folder");
    const [, hash, original] = regular_file(fs, receipt).toString().split(" ");
    if (hash !== checksum(root, file) || !original || !/^[a-f0-9]{64}$/u.test(original))
      throw new Error("Modified export: " + file);
    entries.push({ file, hash, original });
  }
  if (!entries.length) throw new Error("No verified exports");
  return entries;
}
export async function bundle(root: string, out: string, previous?: string) {
  const rows = exported(root);
  const diff = compare(previous ? exported(previous) : [], rows);
  const skip = new Set(diff.unchanged);
  const included = rows.filter((entry) => !skip.has(entry.file));
  await fs.make_dir_exclusive(out);
  for (const { file, hash } of included) {
    fs.copy_file(resolve(root, file), resolve(out, file));
    if (checksum(out, file) !== hash) throw new Error("Copy failed: " + file);
  }
  fs.write_file_atomic(path.join(out, "Install.ps1"), windowsInstaller);
  save(path.join(out, manifest), included);
  return diff;
}
export function applyBundle(root: string, game: string, restore: boolean) {
  const entries = readEntries(path.join(root, manifest));
  const plan = entries.map(({ file, hash, original }) => {
    const target = resolve(game, file),
      patch = resolve(root, file);
    verify_game_file(target);
    if (checksum(game, file) !== (restore ? hash : original))
      throw new Error("Game version mismatch: " + file);
    if (restore) {
      if (
        digest(regular_file(fs, target + ".lg-backup")) !== original ||
        regular_file(fs, target + ".lg-installed").toString() !== original + " " + hash
      )
        throw new Error("Invalid backup: " + file);
    } else if (
      checksum(root, file) !== hash ||
      fs.exists(target + ".lg-backup") ||
      fs.exists(target + ".lg-installed")
    )
      throw new Error("Patch changed or backup exists: " + file);
    return { target, patch, hash, original };
  });
  if (restore) return plan.map(({ target }) => restore_patch(fs, target));
  const done = [];
  try {
    for (const { target, patch, hash, original } of plan)
      done.push(install_verified(fs, target, patch, hash, original));
    return done;
  } catch (error) {
    const failures: unknown[] = [error];
    for (const row of done.reverse()) {
      try {
        restore_patch(fs, row.installed);
      } catch (rollback) {
        failures.push(rollback);
      }
    }
    if (failures.length > 1)
      throw new AggregateError(failures, "Install failed. Inspect remaining .lg-backup files.");
    throw error;
  }
}
