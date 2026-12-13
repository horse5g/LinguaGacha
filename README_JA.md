<div align=center>
  <img width="640px"  alt="hero-wide-v1" src="https://github.com/user-attachments/assets/ca23dd6d-a676-4c6b-a33e-0a2687bff534" />
</div>
<div align=center>
  <a href="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml"><img alt="Build Windows x64" src="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
</div>
<p align='center'>万能翻訳 AGENT Harness · ワンクリック · 高品質 · 全形式</p>
<p align='center'>漫画 ゲーム 音声・動画 電子書籍 · PDF EPUB ASMR MANGA COMIC RPGGAME GALGAME</p>

&ensp;
&ensp;

## 🌍 README
- [ [中文](./README.md) | [English](./README_EN.md) | [日本語](./README_JA.md) | [한국어](./README_KO.md) | [Deutsch](./README_DE.md) | [Português](./README_PT.md) | [Tiếng Việt](./README_VI.md) ]

## このフォークで追加した機能

**[horse5g/LinguaGacha](https://github.com/horse5g/LinguaGacha)** · [Windows x64](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml) · [対応形式と制限（英語）](./README_EN.md#visual-novel-scene-files) · [デスクトップと CLI の使い方（英語）](./README_EN.md#visual-novel-tools)

[neavo/LinguaGacha](https://github.com/neavo/LinguaGacha) をベースに、ビジュアルノベル向けの翻訳機能を追加しました。対応ゲームのフォルダーを選び、ワークベンチで抽出された台詞を翻訳すると、差し替え用のアーカイブを生成できます。手動での展開や再梱包は不要です。

| エンジン | ゲームフォルダー内のアーカイブ | 個別のスクリプト |
| --- | --- | --- |
| CatSystem2 | KIF `.int` | `.cst` |
| Artemis | PF2 / PF6 / PF8 `.pfs`, `.pfs.001` | `.ast`, `.asb`, `.artemis.txt` |
| SiglusEngine | `Scene.pck` | — |
| KiriKiri / KAG / KiriKiri Z | `.xp3` | `.ks`, `.scn` |
| AdvHD / WillPlus | `.arc` | `.ws2` |

フォルダーの取り込み時に SiglusEngine のプロファイルとキーを探し、KAG SimpleCrypt を識別し、対応する XP3 フィルターを調べます。

**宝箱 → ビジュアルノベルツール** · `cli.exe vn --help`

- 会話枠を検出し、ゲームのフォントでプレビューして、プロジェクト全体のはみ出しを検査できます。[バージョン比較・翻訳の移行・Windows 差分パッチの作成](README_EN.md#game-updates-and-patch-bundles)。
- 翻訳前にゲームの互換性を調べられます。保存済みのプロジェクトで人名や台詞の訳の揺れを探し、JSON 用語集との照合や指定フォントの文字不足の確認もできます。
- 校正では台詞のプレビューと前後の文脈を確認でき、KAG の固定リンクから別のスクリプトに移動できます。はみ出し警告は初期状態では無効です。ゲーム専用パッチに会話枠の設定がある場合や、**テキスト範囲を設定** でスクリーンショット上の台詞の範囲を指定して保存した場合に有効になります。
- 出力時に変更したスクリプトを検証し、検証済みのアーカイブを再利用できます。適用と復元はアーカイブ単位です。暗号化への対応はゲームのバージョンによって異なるため、ゲームのコピーでお試しください。

出力先の `.linguagacha-patches` は保存してください。以前の KAG プロジェクトでは、選択肢を認識するためにスクリプトを再度取り込んでください。

**[Windows x64 · GitHub Actions](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml)** — 対象コミットの成功したビルドから `LinguaGacha-Windows-x64` をダウンロードし、中のポータブル版 ZIP を展開してください。

## 📢 概要 (本家)
- [LinguaGacha](https://github.com/neavo/LinguaGacha) (/ˈlɪŋɡwə ˈɡɑːtʃə/)、翻訳に特化した次世代の `AGENT Harness`
- `ワンクリック`
  - 原文を入れれば、訳文が出てくる
  - 人の手を介さず、多言語間で全自動翻訳
- `高品質`
  - 制限なく自由に出力
  - コンテンツの種類ごとに細かく調整し、最適な翻訳品質を実現
  - スマートな用語管理と校正により、ひとこと伝えるだけで好みの訳に調整
- `オールインワン`
  - ロールプレイ対応、原作の好きな時点からキャラクターになりきって物語を進められる
  - 漫画、ゲーム、電子書籍、音声・動画まで何でも翻訳可能。思いつく限り、訳せないものはない

> <img width="1600" alt="ライトテーマ" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/light.jpg" />

> <img width="1600" alt="ダークテーマ" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/dark.jpg" />

> [!IMPORTANT]
> - [LinguaGacha](https://github.com/neavo/LinguaGacha) で翻訳した作品を公開する際は、目立つ場所に必ず [LinguaGacha](https://github.com/neavo/LinguaGacha) を明記してください！
> - 作者はすべての権利を留保します。ソースコードは閲覧用としてのみ公開しており、いかなる形での組み込み、改変、配布、転売、二次開発も禁止します！

## ✨ 翻訳サンプル（全自動翻訳、人の手を介さずに作成）
<table>
  <tbody>
    <tr><td><details open><summary><b>🗯️ 漫画</b></summary><br><img width="1280" alt="画像" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/image.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎬 動画</b></summary><br><img width="1280" alt="動画" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/video.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎧 音声</b></summary><br><img width="1280" alt="音声" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/audio.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎮 ゲーム</b></summary><br><img width="1280" alt="ゲーム" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/game.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>📚 電子書籍</b></summary><br><img width="1280" alt="電子書籍" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/book.png" /></details></td></tr>
  </tbody>
</table>

> [!TIP]
> 理論上、あらゆるファイル形式、コンテンツ形式、ゲームエンジンを翻訳できます（以下を含みますが、これらに限定されません）：

- 字幕
  - `.srt` `.ass` `.ssa` `.vtt` `.lrc`
- ドキュメント・電子書籍
  - `.md` `.txt` `.pdf` `.epub` `.xlsx`
- 漫画・画像
  - `日本の漫画` `アメコミ` `白黒` `カラー` `横書き` `縦書き`
- 音声・動画
  - `ASMR` `アニメ` `映画・ドラマ` `モーションコミック`
- ゲームエンジン
  - `MTool` `Tyrano` `Godot` `RenPy` `WOLFRPG` `GALGAME` `RPGMAKER` `ACTION GAME MAKER`
  - `Unity` `Naninovel` `Kirikiri` `SRPG Studio` `RPG Developer Bakin` `RealLive` `Escude`
  - `Bruns` `YU-RIS` `Selene` `Artemis` `LiveMaker`

## 🛸 ワークフロー (本家)
- [リリースページ](https://github.com/neavo/LinguaGacha/releases) からアプリケーションをダウンロード
  - Windows:
    - CPU の種類に応じて `*_Windows_x64.zip` または `*_Windows_arm64.zip` をダウンロード
    - 解凍して `app.exe` をダブルクリックして起動
  - <details>
    <summary>macOS:</summary>
    - CPU の種類に応じて `*_macOS_x64.dmg` または `*_macOS_arm64.dmg` をダウンロード
    - アプリケーションフォルダにドラッグし、まだ起動しないでください
    - ターミナルを開き、`sudo xattr -rd com.apple.quarantine /Applications/LinguaGacha.app` と入力して Enter を押してください
    - システムパスワードを入力し、ターミナルを閉じると、通常通り起動できます
    </details>
  - <details>
    <summary>Linux:</summary>
    - CPU の種類に応じて `*_Linux_x64.AppImage` または `*_Linux_arm64.AppImage` をダウンロード
    - `chmod +x LinguaGacha*.AppImage` で実行権限を付与
    - `./LinguaGacha*.AppImage` を実行
    </details>
- [ [DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeekEN) ] など、信頼できる AI モデル API を用意してください
- アプリを起動し、`翻訳したいファイルやフォルダー` を `AGENT` の入力欄にドラッグして Enter キーを押してください！

## 📝 使い方チュートリアル
- **はじめに**
  - [基本チュートリアル](https://github.com/neavo/LinguaGacha/wiki/BasicTutorialEN)　`👈 手順に沿って学べる、初心者必読のチュートリアル`
  - [モデル管理](https://github.com/neavo/LinguaGacha/wiki/ModelManagementEN)　　[DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeekEN)　　[対応フォーマット](https://github.com/neavo/LinguaGacha/wiki/SupportedFileFormatEN)
- **機能**
  - [AGENT](https://github.com/neavo/LinguaGacha/wiki/AgentEN)　　[校正](https://github.com/neavo/LinguaGacha/wiki/ProofreadingEN)　　[用語集](https://github.com/neavo/LinguaGacha/wiki/GlossaryEN)　　[テキスト保護](https://github.com/neavo/LinguaGacha/wiki/TextPreserveEN)　　[テキスト置換](https://github.com/neavo/LinguaGacha/wiki/ReplacementEN)
  - [カスタムプロンプト](https://github.com/neavo/LinguaGacha/wiki/CustomPromptEN)　　[機能設定](https://github.com/neavo/LinguaGacha/wiki/SettingsEN)　　[MTool オプティマイザー](https://github.com/neavo/LinguaGacha/wiki/MToolOptimizerEN)　　[コマンドラインモード](https://github.com/neavo/LinguaGacha/wiki/CLIModeEN)　　[高度な機能](https://github.com/neavo/LinguaGacha/wiki/AdvancedFeaturesEN)
- **ベストプラクティス**
  - [音声・動画の高品質翻訳ガイド](https://github.com/neavo/LinguaGacha/wiki/MediaEN)
  - [漫画・画像の高品質翻訳ガイド](https://github.com/neavo/LinguaGacha/wiki/ImageEN)
  - [Godot ゲームの高品質翻訳ガイド](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForGodotEN)
  - [RenPy ゲームの高品質翻訳ガイド](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRenPyEN)
  - [Tyrano ゲームの高品質翻訳ガイド](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForTyranoEN)
  - [WOLFRPG ゲームの高品質翻訳ガイド](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForWOLFRPGEN)
  - [RPGMAKER ゲームの高品質翻訳ガイド](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRPGMakerEN)
- 各機能の詳しい説明は [Wiki](https://github.com/neavo/LinguaGacha/wiki) をご覧ください

## 📅 最近の更新 (本家)
- 20261213 v0.149.0
  - `GALGAME` 向けフォーマットスキルを追加
    - `Bruns` [#1218](https://github.com/neavo/LinguaGacha/issues/1218) `YU-RIS` [#1215](https://github.com/neavo/LinguaGacha/issues/1215)
    - `Selene` [#1219](https://github.com/neavo/LinguaGacha/issues/1219) `Artemis` [#1221](https://github.com/neavo/LinguaGacha/issues/1221)
  - 音声翻訳のタイムラインの精度を大幅に向上 [#1214](https://github.com/neavo/LinguaGacha/issues/1214)
  - 修正と改善 [#1216](https://github.com/neavo/LinguaGacha/issues/1216) [#1220](https://github.com/neavo/LinguaGacha/issues/1220)

## ❓ よくある質問
- `AGENT` を使わずに翻訳できますか\
  テキストや字幕などの標準対応形式は、`ワークベンチ` やコマンドラインで一括翻訳できます。 [手順を見る](https://github.com/neavo/LinguaGacha/wiki/FAQEN#-can-i-translate-without-agent)

- ゲームやファイルの更新後も、既存の訳文を保持できますか\
  元のプロジェクトで `AGENT` の `ファイルを更新` を使うと、翻訳済みの訳文を保持し、追加・変更された内容だけを翻訳できます。 [手順を見る](https://github.com/neavo/LinguaGacha/wiki/FAQEN#-can-i-keep-existing-translations-after-a-game-or-file-update)

## 😥 サポート
- 実行時のログは `log` フォルダに保存されます
- 問題を報告する際は、関連するログを添付してください
- グループに参加して、ディスカッションやフィードバックもできます。
  - Discord - https://discord.gg/pyMRBGse75
