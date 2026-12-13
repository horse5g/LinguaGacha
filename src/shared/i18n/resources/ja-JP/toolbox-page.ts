import { zh_cn_toolbox_page } from "../zh-CN/toolbox-page";
import type { LocaleMessageSchema } from "../../types";

export const ja_jp_toolbox_page = {
  title: "宝箱",
  vn: {
    review: "訳文チェック",
    project: "プロジェクト (.lg)",
    font: "フォント（.ttf または .otf、任意）",
    terms: "用語（.json、任意）",
    run_review: "訳文を確認",
    processed: "翻訳済みの行",
    conflicts: "訳の不一致",
    terminology: "用語の不一致",
    missing: "不足している字形",
    more: "さらに表示",

    title: "ビジュアルノベルツール",
    description: "ゲームや訳文の確認とパッチ管理",
    inspect: "互換性",
    folder: "ゲームフォルダー",
    choose: "参照",
    scan: "ゲームを調べる",
    copy: "JSON をコピー",
    rows: "行数",
    skipped: "スキップしたスクリプト",
    fonts: "フォント",
    empty: "対応するスクリプトやフォントがありません",
    readable: "読込可能",
    failed: "失敗",
    unsupported: "非対応",
    no_dialogue: "台詞なし",
  },
  entries: {
    game_font: {
      description: "Godot · RenPy · Tyrano · WOLFRPG · RPGMAKER MV/MZ",
    },
    translation_transfer: {
      description:
        "完了済みの訳文を別のプロジェクトに移行します。小説やゲームなどのアップデートによく使われます",
    },
  },
} satisfies LocaleMessageSchema<typeof zh_cn_toolbox_page>;
