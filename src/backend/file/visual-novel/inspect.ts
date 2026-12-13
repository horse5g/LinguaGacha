import type { GameInspection } from "../../../shared/vn-tools";
import path from "node:path";
import { default_native_fs as fs } from "../../../native/native-fs";
import { FileFormatService } from "../file-format-service";
import { GameDirectoryOperations } from "../shared/game/game-directory-operations";
import { source_file_type } from "../source-discovery";
import { archive_type, convert_archive } from "./archive-format";
import { read_siglus_source } from "./siglus-source";
import { scene_role } from "./review";
import { open_xp3 } from "./xp3";

export async function inspect_game(
  directory: string,
  signal?: AbortSignal,
): Promise<GameInspection> {
  const root = path.resolve(directory);
  const service = new FileFormatService(new GameDirectoryOperations(), { target_language: "EN" });
  const files: GameInspection["files"] = [];
  const fonts: string[] = [];
  const pending = [root];
  const engines = new Set<string>();
  while (pending.length) {
    const folder = pending.pop()!;
    for (const entry of fs.read_dirents(folder)) {
      signal?.throwIfAborted();
      const source_path = path.join(folder, entry.name);
      const file_path = path.relative(root, source_path);
      if (entry.isDirectory() && !entry.name.startsWith(".")) pending.push(source_path);
      if (!entry.isFile()) continue;
      if (/\.(?:ttf|otf)$/iu.test(entry.name)) fonts.push(file_path);
      const type = source_file_type(entry.name);
      if (!type || !["CATSYSTEM2", "ARTEMIS", "KIRIKIRI", "ADVHD", "SIGLUS"].includes(type)) {
        if (/\.(?:wsc|tjs|pck)$/iu.test(entry.name))
          files.push({ file: file_path, status: "unsupported" });
        continue;
      }
      const archive = archive_type(entry.name);
      const skipped: string[] = [];
      try {
        const { content } = await service.prepare_source(
          {
            source_path,
            file_path,
            siglus_root: root,
            source: { kind: "file" },
          },
          signal,
        );
        const { items } = archive
          ? await convert_archive(archive, content, file_path, undefined, signal, skipped)
          : await service.parse_asset(file_path, content, type, signal);
        const roles: Record<string, number> = {};
        for (const row of items) {
          const role = scene_role(row);
          roles[role] = (roles[role] ?? 0) + 1;
        }
        const settings = type === "SIGLUS" ? read_siglus_source(content).settings : null;
        const filter =
          archive === "KIRIKIRI"
            ? (await open_xp3(Buffer.from(content.buffer, content.byteOffset, content.byteLength)))
                .saved
            : undefined;
        if (items.length) engines.add(type);
        files.push({
          file: file_path,
          engine: type,
          status: items.length ? "readable" : "no dialogue",
          rows: items.length,
          roles,
          skipped,
          ...(filter !== undefined && {
            filter: typeof filter === "number" ? "fixed XOR" : filter,
          }),
          ...(settings && {
            profile: settings.profile,
            method: settings.method,
            key_available: !!settings.key,
          }),
        });
      } catch (error) {
        signal?.throwIfAborted();
        // Never include codec output or key material in a shareable compatibility report.
        const reason = error instanceof Error ? error.message : "";
        const issue = /ambiguous/i.test(reason)
          ? "ambiguous filter"
          : /key|filter|cipher|angou/i.test(reason)
            ? "check key or filter"
            : /ENOENT|not found/i.test(reason)
              ? "missing file or codec"
              : "unsupported or damaged script";
        files.push({ file: file_path, candidate: type, status: "failed", issue, skipped });
      }
    }
  }
  return { engines: [...engines], fonts, files };
}
