import { zh_cn_toolbox_page } from "../zh-CN/toolbox-page";
import type { LocaleMessageSchema } from "../../types";

export const pt_br_toolbox_page = {
  title: "Baú de tesouros",
  vn: {
    choice: "Escolhas",
    system: "Sistema",
    speaker: "Falantes",
    other: "Outros",
    dialogue: "Diálogos",
    unnamed: "Sem nome",
    ambiguous: "Vários filtros compatíveis",
    key: "Verifique a chave ou filtro",
    damaged: "Script incompatível ou corrompido",
    missing_codec: "Arquivo ou codec ausente",
    profile: "Perfil",
    key_present: "Chave detectada",

    patches: "Patches",
    game: "Arquivo do jogo",
    patch: "Patch gerado",
    install: "Instalar patch",
    restore: "Restaurar original",
    backup: "Backup",
    installed: "Patch instalado",
    restored: "Original restaurado",
    patch_hint:
      "Feche o jogo e escolha o arquivo da pasta do jogo. Para instalar, escolha também o patch correspondente na pasta de exportação original.",
    replace: "Fazer backup e substituir este arquivo do jogo?",
    revert: "Substituir o patch instalado pelo backup verificado?",

    review: "Revisão",
    project: "Projeto (.lg)",
    font: "Fonte (.ttf ou .otf, opcional)",
    terms: "Termos (.json, opcional)",
    run_review: "Revisar traduções",
    processed: "Linhas traduzidas",
    conflicts: "Traduções inconsistentes",
    terminology: "Termos divergentes",
    missing: "Glifos ausentes",
    more: "Mostrar mais",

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
