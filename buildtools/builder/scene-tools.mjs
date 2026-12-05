import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { ZipBuffer } from "node:zlib";
import { ensure_cached_archive } from "./archive-cache.mjs";

const releases = {
  "darwin-arm64": [
    "aarch64-apple-darwin",
    "8826b294405a1c2b9c579ab25a196ade17230ecb6bba1b6f1648c3ff15229659",
  ],
  "darwin-x64": [
    "x86_64-apple-darwin",
    "a8e24e45e39ec7ea4809559eeea6cdee80f4f0950126184ccd489126c1bca422",
  ],
  "win32-arm64": [
    "aarch64-pc-windows-msvc",
    "ef9f268d018be8c95c02ef15b242a0c463c43dffaf94e0473b0abe6933d3f37d",
  ],
  "win32-x64": [
    "x86_64-pc-windows-msvc",
    "f5da371e290e487e19fa19ce9f1ed81cc93fda1474ab514c739d3a74118db9ed",
  ],
  "linux-arm64": [
    "aarch64-unknown-linux-musl",
    "535d08275dd0b7098168eb204e13bbcbcbc9d97f7afa78c578ccff14b76f77c3",
  ],
  "linux-x64": [
    "x86_64-unknown-linux-musl",
    "4a9e91f5cec0cfcb7ddc70a90d86cb8cbba3ee1ed4dd51baae0c2fdbeaefe180",
  ],
};

export async function deploy_scene_tools({ binDirectory, platform, arch }) {
  const [target, digest] = releases[platform + "-" + arch];
  await mkdir(binDirectory, { recursive: true });
  const release = "v0.4.0-alpha.3";
  const archive = "msg_tool-" + release + "-" + target + ".zip";
  const file = await ensure_cached_archive({
    filename: digest + "-" + archive,
    url: "https://github.com/lifegpc/msg-tool/releases/download/" + release + "/" + archive,
    checksum: digest,
  });
  const executable = platform === "win32" ? "msg_tool.exe" : "msg_tool";
  await writeFile(
    path.join(binDirectory, executable),
    new ZipBuffer(await readFile(file)).get(executable).contentSync(),
    { mode: 0o755 },
  );
  await copyFile(
    new URL("./msg-tool-LICENSE.txt", import.meta.url),
    path.join(binDirectory, "msg-tool-LICENSE.txt"),
  );
  const wheel = "siglus_ssu-0.5.9-py3-none-any.whl";
  const wheelFile = await ensure_cached_archive({
    filename: wheel,
    url:
      "https://files.pythonhosted.org/packages/57/a2/59aa67d42389bdc86461237f2db6726391075ab91f1ed1a5d821b1f66d0b/" +
      wheel,
    checksum: "2746f615b26e17977880ef5e6975c35d0a1310c7361623daa2d3664244be9da6",
  });
  await copyFile(wheelFile, path.join(binDirectory, wheel));
}
