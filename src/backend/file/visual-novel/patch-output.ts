import { createHash } from "node:crypto";
import path from "node:path";
import type { NativeFs } from "../../../native/native-fs";

import type { Item } from "../../../domain/item";
import { original_xp3 } from "./xp3";
import { read_siglus_source } from "./siglus-source";

export function digest(value: string | Uint8Array) {
  return createHash("sha256").update(value).digest("hex");
}

// Reused export directories may also contain user files. Only retire a patch
// when its destination, source asset and current contents match our receipt.
export function patch_paths(fs: NativeFs, root: string, file: string) {
  const target = path.resolve(root, file);
  const receipts = path.join(root, ".linguagacha-patches");
  const receipt = path.join(receipts, digest(fs.to_identity_path(target)) + ".sha256");
  return { target, receipt, receipts };
}

// A receipt is reusable only for the same prepared asset, row addresses, translations,
// codec settings and actual bytes on disk. Bump the version when writer semantics change.
export function patch_revision(source: Buffer, items: readonly Item[]) {
  const hash = createHash("sha256").update("vn-1").update(digest(source));
  hash.update(
    JSON.stringify([
      process.env.LG_XP3_CIPHER,
      process.env.LG_SIGLUS_PROFILE,
      process.env.LG_MSG_TOOL,
      process.env.LG_SIGLUS_SSU,
    ]),
  );
  for (const item of items)
    hash.update(
      JSON.stringify([
        item.file_type,
        item.row,
        item.tag,
        item.extra_field,
        item.src,
        item.name_src,
        item.status,
        item.dst,
        item.name_dst,
      ]),
    );
  return hash.digest("hex");
}

export function write_patch(
  fs: NativeFs,
  root: string,
  file: string,
  source: Buffer,
  patch: Uint8Array | undefined,
  revision?: string,
) {
  const { target, receipt, receipts } = patch_paths(fs, root, file);
  check_target(fs, root, target, file);
  if (!patch && !fs.exists(receipt)) return;
  if (fs.exists(receipts) && fs.lstat(receipts).isSymbolicLink())
    throw new Error("Unexpected patch metadata link");
  if (fs.exists(receipt) && !fs.lstat(receipt).isFile()) throw new Error("Invalid patch metadata");
  if (fs.exists(target) && !fs.lstat(target).isFile())
    throw new Error("Unexpected patch destination: " + file);
  const sourceHash = digest(source);
  if (patch) {
    fs.make_dir(path.dirname(target));
    fs.make_dir(receipts);
    const original = /\.xp3$/iu.test(file)
      ? original_xp3(source)
      : /\.pck$/iu.test(file)
        ? read_siglus_source(source).pack
        : source;
    fs.write_file_atomic(target, patch);
    fs.write_file_atomic(
      receipt,
      [sourceHash, digest(patch), digest(original), revision ?? "-"].join(" "),
    );
    return;
  }
  if (fs.exists(target)) {
    if (
      fs.read_text_file(receipt).split(" ").slice(0, 2).join(" ") !==
      sourceHash + " " + digest(fs.read_file(target))
    )
      return;
    fs.unlink(target);
  }
  fs.unlink(receipt, { force: true });
}

function read_reusable_patch(fs: NativeFs, root: string, file: string, revision: string) {
  // Externally provided tools can change in place even when their paths do not.
  if (
    /\.pck$/iu.test(file)
      ? process.env.LG_SIGLUS_KEY_FILE || process.env.LG_SIGLUS_SSU
      : process.env.LG_MSG_TOOL
  )
    return false;
  const { target, receipt, receipts } = patch_paths(fs, root, file);
  check_target(fs, root, target, file);
  if (
    !fs.exists(receipts) ||
    fs.lstat(receipts).isSymbolicLink() ||
    !fs.exists(receipt) ||
    !fs.lstat(receipt).isFile()
  )
    return false;
  const [, output, , saved] = fs.read_text_file(receipt).split(" ");
  if (revision !== saved || !fs.exists(target) || !fs.lstat(target).isFile()) return false;
  const bytes = fs.read_file(target);
  return digest(bytes) === output ? bytes : false;
}

// The desktop app creates a new timestamped directory on each export. Restrict
// lookups to siblings from the same project, then copy only verified bytes.
export function previous_exports(fs: NativeFs, root: string) {
  const name = path.basename(root);
  const base = name.replace(/_\d{8}_\d{6}(?:_\d+)?$/u, "");
  if (!base || base === name) return [];
  const parent = path.dirname(root);
  if (!fs.exists(parent)) return [];
  return fs
    .read_dirents(parent)
    .filter(
      (entry) =>
        entry.isDirectory() &&
        entry.name !== name &&
        entry.name.startsWith(base) &&
        /^(?:_\d{8}_\d{6}(?:_\d+)?)?$/u.test(entry.name.slice(base.length)),
    )
    .map((entry) => path.join(parent, entry.name))
    .sort()
    .reverse();
}

export function reusable_patch(
  fs: NativeFs,
  root: string,
  file: string,
  revision: string,
  source?: Buffer,
  previous: readonly string[] = [],
) {
  if (read_reusable_patch(fs, root, file, revision)) return true;
  if (source)
    for (const folder of previous) {
      const patch = read_reusable_patch(fs, folder, file, revision);
      if (patch) {
        write_patch(fs, root, file, source, patch, revision);
        return true;
      }
    }
  return false;
}

export function check_target(fs: NativeFs, root: string, target: string, file: string) {
  const relative = path.relative(root, target);
  if (
    !relative ||
    relative === ".." ||
    relative.startsWith(".." + path.sep) ||
    path.isAbsolute(relative)
  )
    throw new Error("Patch destination outside output folder: " + file);
  let parent = path.resolve(root);
  for (const component of relative.split(path.sep).slice(0, -1)) {
    parent = path.join(parent, component);
    if (fs.exists(parent) && fs.lstat(parent).isSymbolicLink())
      throw new Error("Unexpected link in patch path: " + file);
  }
}

export function regular_file(fs: NativeFs, file: string) {
  if (!fs.lstat(file).isFile()) throw new Error("Expected a regular file: " + file);
  return fs.read_file(file);
}

export function verify_game_file(file: string) {
  if (
    !/\.(?:int|arc|pfs(?:\.\d{3})?|xp3|pck|ttf|otf)$/iu.test(file) ||
    /[:]/u.test(path.basename(file))
  )
    throw new Error("Expected a supported game archive");
}

// Keep the original independently of the export folder. Atomic replacement is last,
// so a failure while saving a backup cannot leave the game partially patched.
export function install_selected_patch(fs: NativeFs, patch: string, game: string) {
  for (let root = path.dirname(patch); ; root = path.dirname(root)) {
    const file = path.relative(root, patch);
    if (fs.exists(patch_paths(fs, root, file).receipt)) return install_patch(fs, root, file, game);
    if (path.dirname(root) === root) throw new Error("Missing export receipt");
  }
}

export function install_patch(fs: NativeFs, root: string, file: string, game: string) {
  verify_game_file(game);
  const { target, receipt, receipts } = patch_paths(fs, root, file);
  check_target(fs, root, target, file);
  if (
    path.basename(target).toLowerCase() !== path.basename(game).toLowerCase() ||
    fs.to_identity_path(target) === fs.to_identity_path(game) ||
    fs.lstat(receipts).isSymbolicLink()
  )
    throw new Error("Mismatched archive or patch path");
  const [, expected, original] = regular_file(fs, receipt).toString().split(" ");
  return install_verified(fs, game, target, expected!, original!);
}

export function install_verified(
  fs: NativeFs,
  game: string,
  target: string,
  expected: string,
  original: string,
) {
  verify_game_file(game);
  const patch = regular_file(fs, target);
  const source = regular_file(fs, game);
  if (digest(patch) !== expected || digest(source) !== original)
    throw new Error("Patch or original checksum mismatch. Regenerate from this game version.");
  const backup = game + ".lg-backup";
  const record = game + ".lg-installed";
  fs.create_file_exclusive(backup);
  let owned = false;
  try {
    fs.write_file_atomic(backup, source);
    if (digest(regular_file(fs, backup)) !== original)
      throw new Error("Backup verification failed");
    fs.create_file_exclusive(record);
    owned = true;
    fs.write_file_atomic(record, original + " " + expected);
    if (digest(regular_file(fs, game)) !== original)
      throw new Error("Game changed during installation");
    fs.write_file_atomic(game, patch);
  } catch (error) {
    if (owned) fs.unlink(record);
    fs.unlink(backup);
    throw error;
  }
  return { installed: game, backup };
}

export function restore_patch(fs: NativeFs, game: string) {
  verify_game_file(game);
  const backup = game + ".lg-backup";
  const record = game + ".lg-installed";
  const [original, installed] = regular_file(fs, record).toString().split(" ");
  const source = regular_file(fs, backup);
  if (digest(source) !== original || digest(regular_file(fs, game)) !== installed)
    throw new Error("Backup or installed file has changed. Restore manually.");
  fs.write_file_atomic(game, source);
  if (digest(regular_file(fs, game)) !== original) throw new Error("Restore verification failed");
  fs.unlink(record);
  fs.unlink(backup);
  return { restored: game };
}
