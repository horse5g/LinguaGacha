import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { NtExecutable, NtExecutableResource, Resource } from "resedit";
import { default_native_fs as fs, type NativeFs } from "../../../native/native-fs";
import { scene_directory } from "./siglus-pack";
import { siglus_command, with_scene_directory } from "./scene-tools";

const execute = promisify(execFile);
const signature = Buffer.from("LinguaGacha:Siglus:1\0");
const engineName = /^siglusengine.*\.exe$/iu;
const keyName = /^(?:key\.txt|暗号\.dat|siglusengine.*\.exe)$/iu;
type Settings = {
  profile: number;
  method: "override" | "embedded-source comparison" | "engine version" | "default";
  key: string | null;
};

function valid_profile(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 11;
}

/** Existing raw PCK assets retain their original environment-based handling. Prepared imports
 * store codec settings beside the original bytes so reopening the project needs no installation. */
export function read_siglus_source(bytes: Uint8Array) {
  const buffer = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (!buffer.subarray(0, signature.length).equals(signature))
    return { pack: buffer, settings: null };
  const start = signature.length + 4;
  const length = buffer.readUInt32LE(signature.length);
  if (length > 512 || start + length >= buffer.length)
    throw new Error("Invalid Siglus project asset");
  const settings = JSON.parse(buffer.toString("utf8", start, start + length)) as Settings;
  if (
    !settings ||
    !valid_profile(settings.profile) ||
    !["override", "embedded-source comparison", "engine version", "default"].includes(
      settings.method,
    ) ||
    !(
      settings.key === null ||
      (typeof settings.key === "string" && /^[0-9a-f]{32}$/u.test(settings.key))
    )
  )
    throw new Error("Invalid Siglus project settings");
  return { pack: buffer.subarray(start + length), settings };
}

function engine_profile(file: string, native: NativeFs) {
  const bytes = native.read_file(file);
  try {
    const pe = NtExecutable.from(bytes, { ignoreCert: true });
    const entries = NtExecutableResource.from(pe).entries;
    for (const version of Resource.VersionInfo.fromEntries(entries)) {
      const { fileVersionMS: ms, fileVersionLS: ls } = version.fixedInfo;
      if (ms !== 0x10001) continue;
      if (ls === (140 << 16) + 4) return 1;
      if (ls === 137 << 16) return 2;
    }
  } catch {
    // Some launchers have no readable PE version resource.
  }
  return undefined;
}

function companion_files(file: string, root: string, native: NativeFs) {
  const relative = path.relative(root, file);
  if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative))
    throw new Error("Siglus package is outside its selected folder");
  const files: string[] = [];
  for (let dir = path.dirname(file); ; dir = path.dirname(dir)) {
    files.push(
      ...native
        .read_dirents(dir)
        .filter((entry) => entry.isFile() && keyName.test(entry.name))
        .map((entry) => path.join(dir, entry.name))
        .sort(),
    );
    if (!path.relative(root, dir) || path.dirname(dir) === dir) break;
  }
  return files;
}

export async function prepare_siglus_source(
  pack: Buffer,
  file: string,
  root: string,
  native: NativeFs,
  signal?: AbortSignal,
) {
  const { scenes } = scene_directory(pack);
  const companions = companion_files(path.resolve(file), path.resolve(root), native);
  const command = siglus_command();
  return with_scene_directory(async (cwd) => {
    const run = async (args: string[]) => {
      try {
        return (
          await execute(command.executable, [...command.args, ...args], {
            cwd,
            signal,
            windowsHide: true,
            maxBuffer: 16 * 1024 * 1024,
          })
        ).stdout;
      } catch (error) {
        signal?.throwIfAborted();
        // Candidate rejection and negative comparisons are normal codec exit statuses.
        // Keep key material from codec stdout/stderr out of application diagnostics.
        if (error instanceof Error && "code" in error && (error.code === 1 || error.code === 2))
          return null;
        throw new Error("Could not run the Siglus codec during game detection");
      }
    };
    const settings: Settings = { profile: 0, method: "default", key: null };
    const local = path.join(cwd, "Scene.pck");
    const keyFile = path.join(cwd, "key.txt");
    const embedded = pack.readUInt32LE(88) !== 0;
    if (embedded) await fs.write_file(local, pack);
    if (pack.readUInt32LE(84) && scenes.length) {
      const first = scenes.find((scene) => scene.end > scene.start);
      if (!first) throw new Error("Encrypted Siglus package contains no scene data");

      const override = process.env.LG_SIGLUS_KEY_FILE;
      const candidates = override
        ? [path.resolve(override)]
        : [...(embedded ? [local] : []), ...companions];
      const probeDir = path.join(cwd, "probe", "scenes");
      await fs.make_dir_async(probeDir);
      const dat = path.join(probeDir, "sample.dat");
      await fs.write_file(dat, pack.subarray(first.start, first.end));
      for (const candidate of candidates) {
        const description = await run(["-a", "--angou", candidate]);
        const line = description?.match(/^key\.txt: ((?:0x[\da-f]{2}, ){15}0x[\da-f]{2})\s*$/imu);
        if (!line) continue;
        const key = Buffer.from(line[1]!.split(", ").map((value) => Number(value)));
        // Isolate the probe from embedded fallback keys. A successful map must use this candidate.
        const trial = path.join(probeDir, "key.txt");
        await fs.write_file(trial, key);
        if ((await run(["-m", dat, "--angou", trial])) === null) continue;
        settings.key = key.toString("hex");
        await fs.write_file(keyFile, key);
        break;
      }
      if (!settings.key)
        throw new Error(
          "No matching Siglus scene key found. Supply the game's key.txt, key data file, SiglusEngine executable, or LG_SIGLUS_KEY_FILE.",
        );
    }
    const override = process.env.LG_SIGLUS_PROFILE;
    if (override) {
      const profile = Number(override);
      if (!/^\d+$/u.test(override) || !valid_profile(profile))
        throw new Error("LG_SIGLUS_PROFILE must be 0 through 11");
      settings.profile = profile;
      settings.method = "override";
    } else {
      for (const exe of companions.filter((f) => engineName.test(path.basename(f)))) {
        const profile = engine_profile(exe, native);
        if (profile !== undefined) {
          settings.profile = profile;
          settings.method = "engine version";
          break;
        }
      }
      if (embedded && settings.method === "default") {
        const report = path.join(cwd, "profiles.json");
        if ((await run(["test", "--serial", "--report-json", report, local])) !== null) {
          const result = JSON.parse(fs.read_text_file(report)).results?.[0];
          if (["EXACT", "PAYLOAD_SAME"].includes(result?.status) && valid_profile(result.profile)) {
            settings.profile = result.profile;
            settings.method = "embedded-source comparison";
          }
        }
      }
    }
    const metadata = Buffer.from(JSON.stringify(settings));
    const length = Buffer.alloc(4);
    length.writeUInt32LE(metadata.length);
    return Buffer.concat([signature, length, metadata, pack]);
  });
}
