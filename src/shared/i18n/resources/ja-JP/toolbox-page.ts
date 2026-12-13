import { zh_cn_toolbox_page } from "../zh-CN/toolbox-page";
import type { LocaleMessageSchema } from "../../types";

export const ja_jp_toolbox_page = {
  title: "宝箱",
  vn: {
    choice: "選択肢",
    system: "システム",
    speaker: "話者",
    other: "その他",
    dialogue: "台詞",
    unnamed: "名前なし",
    ambiguous: "複数のフィルターが一致",
    key: "キーまたはフィルターを確認",
    damaged: "未対応または破損したスクリプト",
    missing_codec: "ファイルまたはコーデックがありません",
    profile: "プロファイル",
    key_present: "キー検出済み",

    patches: "パッチ",
    game: "ゲームのアーカイブ",
    patch: "生成済みパッチ",
    install: "パッチを適用",
    restore: "元に戻す",
    backup: "バックアップ",
    installed: "適用しました",
    restored: "復元しました",
    patch_hint:
      "ゲームを終了してゲーム内のアーカイブを選択してください。適用時は元の出力フォルダーから対応するパッチも選択してください。",
    replace: "このアーカイブをバックアップして置き換えますか？",
    revert: "検証済みのバックアップから復元しますか？",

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
