import { createHash } from "node:crypto";
import path from "node:path";
import type { NativeFs } from "../../../native/native-fs";

function digest(value: string | Uint8Array) {
  return createHash("sha256").update(value).digest("hex");
}

// Reused export directories may also contain user files. Only retire a patch
// when its destination, source asset and current contents match our receipt.
export function write_patch(
  fs: NativeFs,
  root: string,
  file: string,
  source: Buffer,
  patch: Uint8Array | undefined,
) {
  const target = path.resolve(root, file);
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
  const receipts = path.join(root, ".linguagacha-patches");
  const receipt = path.join(receipts, digest(fs.to_identity_path(target)) + ".sha256");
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
    fs.write_file_atomic(target, patch);
    fs.write_file_atomic(receipt, sourceHash + " " + digest(patch));
    return;
  }
  if (fs.exists(target)) {
    if (fs.read_text_file(receipt) !== sourceHash + " " + digest(fs.read_file(target))) return;
    fs.unlink(target);
  }
  fs.unlink(receipt, { force: true });
}
