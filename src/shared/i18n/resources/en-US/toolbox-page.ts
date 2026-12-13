import { zh_cn_toolbox_page } from "../zh-CN/toolbox-page";
import type { LocaleMessageSchema } from "../../types";

export const en_us_toolbox_page = {
  title: "Treasure Box",
  vn: {
    title: "Visual Novel Tools",
    description: "Inspect games, review translations and manage patches",
    inspect: "Compatibility",
    folder: "Game folder",
    choose: "Browse",
    scan: "Inspect game",
    copy: "Copy JSON",
    rows: "Rows",
    skipped: "Skipped scripts",
    fonts: "Fonts",
    empty: "No supported scripts or fonts found",
    readable: "Readable",
    failed: "Failed",
    unsupported: "Unsupported",
    no_dialogue: "No dialogue",
  },
  entries: {
    game_font: {
      description: "Godot · RenPy · Tyrano · WOLFRPG · RPGMAKER MV/MZ",
    },
    translation_transfer: {
      description:
        "Transfer completed translations into another project, commonly used for updating content such as novels or games",
    },
  },
} satisfies LocaleMessageSchema<typeof zh_cn_toolbox_page>;
