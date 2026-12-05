import { default_native_fs as fs } from "../../../native/native-fs";
import { tmpdir } from "node:os";
import path from "node:path";

let toolsDirectory: string | undefined;
export function configure_scene_tools(directory?: string) {
  toolsDirectory = directory;
}
export function scene_tool(name: string) {
  if (!toolsDirectory) return name;
  return path.join(toolsDirectory, process.platform === "win32" ? name + ".exe" : name);
}
export function siglus_command() {
  if (process.env.LG_SIGLUS_SSU || !toolsDirectory)
    return { executable: process.env.LG_SIGLUS_SSU || "siglus-ssu", args: [] };
  return {
    executable: scene_tool("uv"),
    args: [
      "tool",
      "run",
      "--no-index",
      "--python",
      ">=3.12",
      "--from",
      path.join(toolsDirectory, "siglus_ssu-0.5.9-py3-none-any.whl"),
      "siglus-ssu",
    ],
  };
}

/** Keep scratch names independent of user filenames. Concurrent assets never share codec outputs. */
export async function with_scene_directory<T>(operation: (directory: string) => Promise<T>) {
  const directory = await fs.make_temp_dir(path.join(tmpdir(), "linguagacha-scene-"));
  try {
    return await operation(directory);
  } finally {
    await fs.remove_async(directory, { recursive: true, force: true });
  }
}
