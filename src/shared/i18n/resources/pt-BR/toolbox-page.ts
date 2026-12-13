import { zh_cn_toolbox_page } from "../zh-CN/toolbox-page";
import type { LocaleMessageSchema } from "../../types";

export const pt_br_toolbox_page = {
  title: "Baú de tesouros",
  vn: {
    title: "Ferramentas de visual novel",
    description: "Inspecione jogos, revise traduções e gerencie patches",
    inspect: "Compatibilidade",
    folder: "Pasta do jogo",
    choose: "Procurar",
    scan: "Inspecionar jogo",
    copy: "Copiar JSON",
    rows: "Linhas",
    skipped: "Scripts ignorados",
    fonts: "Fontes",
    empty: "Nenhum script ou fonte compatível encontrado",
    readable: "Legível",
    failed: "Falha",
    unsupported: "Incompatível",
    no_dialogue: "Sem diálogo",
  },
  entries: {
    game_font: {
      description: "Godot · RenPy · Tyrano · WOLFRPG · RPGMAKER MV/MZ",
    },
    translation_transfer: {
      description:
        "Transfere traduções concluídas para outro projeto, comumente usado para atualizar conteúdos como novels ou jogos",
    },
  },
} satisfies LocaleMessageSchema<typeof zh_cn_toolbox_page>;
