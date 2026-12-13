<div align=center>
  <img width="640px"  alt="hero-wide-v1" src="https://github.com/user-attachments/assets/ca23dd6d-a676-4c6b-a33e-0a2687bff534" />
</div>
<div align=center>
  <a href="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml"><img alt="Build Windows x64" src="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
</div>
<p align='center'>All-in-One Translation AGENT Harness · One-Click · High Quality · All Formats</p>
<p align='center'>Comics Games Audio &amp; Video E-books · PDF EPUB ASMR MANGA COMIC RPGGAME GALGAME</p>

&ensp;
&ensp;

## 🌍 README
- [ [中文](./README.md) | [English](./README_EN.md) | [日本語](./README_JA.md) | [한국어](./README_KO.md) | [Deutsch](./README_DE.md) | [Português](./README_PT.md) | [Tiếng Việt](./README_VI.md) ]

## What this fork adds

**[horse5g/LinguaGacha](https://github.com/horse5g/LinguaGacha)** · [Windows x64](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml) · [Formats and limits](#visual-novel-scene-files) · [Desktop and CLI guide](#visual-novel-tools)

This fork of [neavo/LinguaGacha](https://github.com/neavo/LinguaGacha) adds a visual novel workflow. Select a supported game folder, translate the extracted dialogue in the Workbench, then generate replacement archives without manually unpacking or repacking scripts.

| Engine | Game folder input | Loose scripts |
| --- | --- | --- |
| CatSystem2 | KIF `.int` | `.cst` |
| Artemis | PF2 / PF6 / PF8 `.pfs`, `.pfs.001` | `.ast`, `.asb`, `.artemis.txt` |
| SiglusEngine | `Scene.pck` | — |
| KiriKiri / KAG / KiriKiri Z | `.xp3` | `.ks`, `.scn` |
| AdvHD / WillPlus | `.arc` | `.ws2` |

Folder import checks for SiglusEngine profiles and keys, recognizes KAG SimpleCrypt, and tries supported XP3 filters.

**Treasure Box → Visual Novel Tools** · `cli.exe vn --help`

- Detect a textbox, preview local fonts and scan the whole project for overflow. [Compare releases, migrate translations and build incremental Windows patch bundles](#game-updates-and-patch-bundles).
- Inspect the game before translating. Review a saved project for inconsistent names and dialogue, check terms against a JSON dictionary, or find missing characters in a selected font.
- In **Proofreading**, preview dialogue in context and follow KAG choices with explicit targets across scripts. Overflow warnings are off by default. A game-specific patch can provide textbox settings, or you can choose **Set text boundary** and trace the dialogue area on a screenshot.
- When you export, LinguaGacha checks changed scripts and can reuse verified archives. Install one archive at a time and restore its backup from the same tool. Test on a copy of the game. Encryption support varies by release.

**[Windows x64 · GitHub Actions](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml)** — Choose a successful build for the commit you want and download the `LinguaGacha-Windows-x64` artifact. Extract the portable ZIP inside.

## 📢 Overview (Upstream)
- [LinguaGacha](https://github.com/neavo/LinguaGacha) (/ˈlɪŋɡwə ˈɡɑːtʃə/), a next-generation `AGENT Harness` specialized in translation
- `One-Click`
  - Drop in the original, get a translation back
  - Translate automatically between languages without manual intervention
- `High Quality`
  - Export freely without restrictions
  - Fine-tuned for each type of content to deliver the best translation quality
  - With smart terminology management and review, a quick chat lets you adapt the translation to your preferences
- `All-in-One`
  - Roleplay as any character from the original story, jumping in at any point to carry the plot forward
  - Translates everything — comics, games, e-books, audio & video — if you can think of it, it can translate it

> <img width="1600" alt="Light theme" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/light.jpg" />

> <img width="1600" alt="Dark theme" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/dark.jpg" />

> [!IMPORTANT]
> - When publishing a work translated with [LinguaGacha](https://github.com/neavo/LinguaGacha), you must credit [LinguaGacha](https://github.com/neavo/LinguaGacha) prominently!
> - The author reserves all rights. The source code is provided for display purposes only. All forms of integration, modification, distribution, resale, and further development are prohibited!

## ✨ Showcase (Fully automatic translation, zero manual intervention)
<table>
  <tbody>
    <tr><td><details open><summary><b>🗯️ Comics</b></summary><br><img width="1280" alt="Images" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/image.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎬 Video</b></summary><br><img width="1280" alt="Video" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/video.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎧 Audio</b></summary><br><img width="1280" alt="Audio" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/audio.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎮 Games</b></summary><br><img width="1280" alt="Games" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/game.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>📚 E-books</b></summary><br><img width="1280" alt="E-books" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/book.png" /></details></td></tr>
  </tbody>
</table>

> [!TIP]
> In theory, any file format, content type, or game engine can be translated, including but not limited to the following:

- Subtitles
  - `.srt` `.ass` `.ssa` `.vtt` `.lrc`
- Documents & E-books
  - `.md` `.txt` `.pdf` `.epub` `.xlsx`
- Comics & Images
  - `Manga` `American comics` `Black and white` `Color` `Horizontal text` `Vertical text`
- Audio & Video
  - `ASMR` `Anime` `TV & Film` `Motion Comics`
- Game Engines
  - `MTool` `Tyrano` `Godot` `RenPy` `WOLFRPG` `GALGAME` `RPGMAKER` `ACTION GAME MAKER`
  - `Unity` `Naninovel` `Kirikiri` `SRPG Studio` `RPG Developer Bakin` `RealLive` `Escude`
  - `Bruns` `YU-RIS` `Selene` `Artemis` `LiveMaker`

## 🛸 Basic Workflow (Upstream)
- Download application from [Releases page](https://github.com/neavo/LinguaGacha/releases)
  - Windows:
    - Download `*_Windows_x64.zip` or `*_Windows_arm64.zip` according to your CPU type
    - Extract it and double-click `app.exe` to launch
  - <details>
    <summary>macOS:</summary>
    - Download `*_macOS_x64.dmg` or `*_macOS_arm64.dmg` according to your CPU type
    - Drag it to the Applications folder, but do not launch it yet
    - Open Terminal, enter `sudo xattr -rd com.apple.quarantine /Applications/LinguaGacha.app`, then press Enter
    - Enter your system password, close Terminal, and you can launch it normally
    </details>
  - <details>
    <summary>Linux:</summary>
    - Download `*_Linux_x64.AppImage` or `*_Linux_arm64.AppImage` according to your CPU type
    - Add executable permission with `chmod +x LinguaGacha*.AppImage`
    - Run `./LinguaGacha*.AppImage`
    </details>
- Obtain access to a reliable AI model API, such as [ [DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeekEN) ]
- Launch the app, drag the `files or folders you want to translate` into the `AGENT` input box, and press Enter!

## 📝 User Guide
- **Getting Started**
  - [Basic Tutorial](https://github.com/neavo/LinguaGacha/wiki/BasicTutorialEN)　`👈 Step-by-step tutorial, a must-read for beginners`
  - [Models](https://github.com/neavo/LinguaGacha/wiki/ModelManagementEN)　　[DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeekEN)　　[File Format Support](https://github.com/neavo/LinguaGacha/wiki/SupportedFileFormatEN)
- **Features**
  - [AGENT](https://github.com/neavo/LinguaGacha/wiki/AgentEN)　　[Proofreading](https://github.com/neavo/LinguaGacha/wiki/ProofreadingEN)　　[Glossary](https://github.com/neavo/LinguaGacha/wiki/GlossaryEN)　　[Text Preserve](https://github.com/neavo/LinguaGacha/wiki/TextPreserveEN)　　[Text Replacement](https://github.com/neavo/LinguaGacha/wiki/ReplacementEN)
  - [Custom Prompts](https://github.com/neavo/LinguaGacha/wiki/CustomPromptEN)　　[Function Settings](https://github.com/neavo/LinguaGacha/wiki/SettingsEN)　　[MTool Optimizer](https://github.com/neavo/LinguaGacha/wiki/MToolOptimizerEN)　　[CLI Mode](https://github.com/neavo/LinguaGacha/wiki/CLIModeEN)　　[Advanced Features](https://github.com/neavo/LinguaGacha/wiki/AdvancedFeaturesEN)
- **Best Practices**
  - [Best Practices for High-Quality Translation of Audio and Video](https://github.com/neavo/LinguaGacha/wiki/MediaEN)
  - [Best Practices for High-Quality Translation of Comics and Images](https://github.com/neavo/LinguaGacha/wiki/ImageEN)
  - [Best Practices for High-Quality Translation of Godot Engine Games](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForGodotEN)
  - [Best Practices for High-Quality Translation of RenPy Engine Games](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRenPyEN)
  - [Best Practices for High-Quality Translation of Tyrano Engine Games](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForTyranoEN)
  - [Best Practices for High-Quality Translation of WOLFRPG Engine Games](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForWOLFRPGEN)
  - [Best Practices for High-Quality Translation of RPGMAKER Engine Games](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRPGMakerEN)
- You can find more details on each feature in the [Wiki](https://github.com/neavo/LinguaGacha/wiki)

## Visual novel scene files

Select the game folder or individual archives as project sources, translate the scene rows in the Workbench, then generate translated files.

| Engine | Project source | Generated file |
| --- | --- | --- |
| CatSystem2 archives | Game folder with KIF `.int` files | Replacement `.int` for each edited archive, including encrypted KIF |
| KiriKiri / KAG / KiriKiri Z | Standard XP3 game folders, loose KAG `.ks` or supported compiled `.scn` scenes | Replacement `.xp3` or translated script |
| AdvHD / WillPlus | Game folders with UTF-16 directory `.arc` archives such as `Rio.arc`, or encoded `.ws2` files | Replacement archive or translated script |
| Artemis archives | Game folder with PF2, PF6 or PF8 `.pfs` or numbered `.pfs.001` files | Replacement archive with the original name and version |
| CatSystem2 | Unpacked `.cst` scene | Translated `.cst`, with dialogue, speaker names and choice text |
| Artemis | Unpacked `.ast` or `.asb` scene | Translated script in the same format |
| Artemis text scripts | Copy the script with a `.artemis.txt` suffix to select the Artemis parser | Restore its original filename when installing the translation |
| SiglusEngine | Game folder containing `Scene.pck`, or the package itself | Replacement `Scene.pck` at its game-relative path |

For a folder import, copy the contents of the generated game-named folder into a backup copy of the matching game installation. For example, `translated/My Game/Data/scene.int` goes to `My Game/Data/scene.int`. Each replacement contains the translated scripts and the archive's other members. Archives with no edited scripts are omitted. When reusing an output folder, keep its `.linguagacha-patches` directory. It records checksums so reverting all edits removes only matching generated patches. Files from older builds without checksums and externally modified files are preserved during cleanup. Encrypted CatSystem2 scenes appear with numbered tags such as `scene-12.cst`; their original directory entries are retained for the game. CatSystem2 scene text uses the codec's default CP932 encoding.

KiriKiri reads standard XP3 archives and preserves shared data by appending the edited scripts and a new index. KAG SimpleCrypt modes 0 and 1 and compressed mode 2 are detected automatically and restored on export. This also works inside supported XP3 archives. KAG imports visible text between tags, link captions and quoted literal `text` attributes on `glink` choices and `dialog` prompts. Script expressions beginning with `&` or `%` in those attributes remain untouched. Keep the original quote delimiter out of translated attributes. Re-import older scripts containing those commands because the extra rows can change line numbers. Translations must fit the source encoding (UTF-8, BOM-marked UTF-16 or CP932). AdvHD requires a WillPlus archive with encoded WS2 scripts. Older WSC scripts use a different format.

For protected XP3 files, select the game folder so LinguaGacha can match executable filenames beside each archive and up to the selected root. The built-in table covers 117 executable names from [GARbro's format database](https://github.com/crskycode/GARbro/blob/master/ArcFormats/Resources/Formats.dat) for HashCrypt and fixed XOR. Detection reads filenames without launching the game. When there is no match, LinguaGacha compares script headers and checksums across the archive. One script can leave HashCrypt and fixed XOR indistinguishable. FateCrypt checksums cover encrypted bytes, so automatic detection also requires a recognized script header.

If detection fails or a release uses a different filter, set `LG_XP3_CIPHER` before launching and importing. Use `hash`, `fate`, `adler-le` or `xor:HH` with a two-digit hexadecimal byte. The project saves the selected filter with the source archive for future exports. Re-import to change the selection. Older projects with raw protected archives still need the override. Custom directories and other filters require game-specific support. AdvHD WS2 and KiriKiri SCN exports are read back to check for changed or truncated text before writing the patch.

Artemis archives expose `.ast`, `.asb`, `.artemis.txt`, and `.txt` scenes under `script`, `scripts`, or `scenario` directories. Numbered PFS files must each contain their own archive directory. Keep Artemis plain-text translations on one line and avoid a leading label marker (`*`). In CatSystem2, enter a real line break when intended. Literal `\n` text is rejected because the codec interprets it as a line break.

Siglus scene names appear as row tags. Dialogue and speaker rows are eligible for translation. The codec also exposes other strings, which can include choices, resource names and script identifiers. These rows start excluded and can be enabled individually in proofreading. The bundled Siglus CLI uses Python 3.12 or newer through uv. Install Python before first use on an offline computer. For folder imports, LinguaGacha finds scene packages recursively and checks for key material embedded in the package, in `key.txt` or `暗号.dat`, or in a matching `SiglusEngine*.exe` beside the package or up to the selected game root. It checks a candidate against a scene before saving it. Executables are read as data. The project keeps the resolved key and profile so it can generate a patch after the installation moves. Share the generated patch if you want to distribute just the translated package.

LinguaGacha recognizes the documented engine versions 1.1.140.4 and 1.1.137.0. When embedded source is available and the version is unknown, it asks the codec to rebuild and compare profiles. It uses profile 0 when there is insufficient evidence. For another known profile or a separate key file, set `LG_SIGLUS_PROFILE` or `LG_SIGLUS_KEY_FILE` before importing the game. Re-import the original package to change a saved selection.

Codec versions and supported variants are documented upstream. [msg-tool v0.4.0-alpha.3](https://github.com/lifegpc/msg-tool/tree/v0.4.0-alpha.3) · [Siglus scene utility](https://github.com/Jirehlov/SiglusSceneScriptUtility)

### Proofread and verify a patch

1. In **Proofreading**, open a dialogue row. The simulated textbox shows the current draft and speaker as you type. Empty drafts show the source. The speaker falls back to the original name.
2. To check overflow, choose **Set text boundary** in the dialogue preview. Warnings stay off until you save a boundary or a game-specific patch supplies textbox settings.
   - Use the sample or choose **Load screenshot** with a full frame from the game. Choose **Hide draft** to see the original lettering. Drag from outside the outline to draw a new rectangle around the usable text area. Leave out the speaker name, margins and advance icon.
   - Drag inside to move the rectangle or use the lower-right corner to resize it. Adjust the position, dimensions, font size and line height in pixels. Choose **Show draft** if hidden. A red outline flags overflow.
   - **Save boundary** stores the measurements locally for this project path and engine. The screenshot is temporary. **Turn off warnings** clears the manual boundary and disables warnings. **Use patch defaults** restores the game's settings when available.
   - **Detect textbox** looks for a wide panel in the lower part of a screenshot. Check its suggested margins before saving. Transparent, vertical and full-screen layouts may need manual adjustment. Changing screen width or height scales the region, and changing height also scales the font and line spacing.
   - Choose **Find fonts in game folder** and select a folder. A single loose TTF or OTF loads automatically. With multiple candidates, select the one used by the game. Save the boundary to keep the font active for this session. Re-select it after restarting the app.
   - **Scan project** checks completed, saved VN translations across all supported engines, including filtered-out rows. Save your edits first. Rows without an enabled boundary count as skipped. The report tests smaller font sizes down to half size and checks whether a shorter translation from the same engine, source, speaker and row kind fits. Review each suggestion in context.
   - The preview estimates wrapping using the selected font or the app font. It leaves the translation unchanged. Verify the result in game, especially for custom fonts and control codes.
3. Open **Context** to compare up to ten nonempty rows on each side within the same scene. Use the pencil to edit a nearby line. For KAG, context also stops at labels. **Follow choice** opens the first dialogue under a literal local target such as `[link target="*left"]Left[endlink]`. Re-import older KAG scripts to collect labels and links. Literal links such as `[link storage="route/left.ks" target="*start"]` also work between imported scripts relative to the current script in the same XP3 or loose folder tree. Match path spelling and case. Dynamic targets and compiled route logic are outside this view.
4. Generate translated files. Each changed script is read back before writing. Rebuilt KIF, PFS, ARC and XP3 archives are checked for directory and script changes. Siglus packs are decoded again to compare scene order, string indices, kinds and text. A failed check stops that file from being written. Check the reported file, correct the draft and regenerate. Earlier output may still exist.
5. Back up the originals and try the patch in a copy of the game. Check fonts, choices and scene transitions in play.

### Visual novel tools

Open **Treasure Box → Visual Novel Tools**. You can use all three tabs without opening a project in the workspace.

- **Compatibility** scans a game folder for scripts, archives and fonts. Expand skipped scripts to see which files need attention.
- **Translation review** reads a saved `.lg` project. Optionally select a font and a JSON terms dictionary. **Copy JSON** copies the full report, including rows beyond the first 50 displayed in each group.
- **Patches** installs or restores one archive at a time. Close the game, select the archive in the game folder and choose its replacement from the original export folder. Check both paths in the confirmation dialog. To undo the installation, choose the installed archive and **Restore original**. Keep the `.lg-backup` file and the `.lg-installed` receipt beside it.


The desktop app reuses verified archive patches from the same export folder or earlier timestamped folders with the same project name. It checks the source, translation rows, codec settings and output checksum. A changed archive is rebuilt as a whole. Keep the hidden `.linguagacha-patches` folder with its export. Moving the export can invalidate its receipts.

On Windows run these commands from the application directory. Use `cli.exe vn --help` for syntax.

```powershell
.\cli.exe vn inspect "D:\Games\Example" > compatibility.json
.\cli.exe vn review "D:\Projects\Example.lg" --font "D:\Games\Example\ui.ttf" --terms terms.json > review.json
```

- **Inspect** tries supported loose scripts and archives before translation. It lists readable engines, scene row counts, roles, skipped script members, problem files and loose font candidates. It can take as long as import. A readable archive still needs an in-game test.
- **Review** opens a local project read-only and flags inconsistent translations of repeated lines and names. Both options are optional. The terms file is a case-sensitive JSON dictionary such as `{"扉":"Door"}`. Matching uses literal substrings. Reports contain translation excerpts, so review them before sharing.
- **Fonts** are checked against one selected TTF or OTF Unicode character map. Choose the font the game actually uses. Missing characters include a code point and an example row. Fallback fonts, shaping, embedded fonts and font collections are outside this check. Without `--font`, `missing_glyphs` is null.
- **XP3** can identify fixed-byte XOR on scripts without a byte-order mark. The experimental `adler-le` filter repeats the four little-endian bytes of the plaintext Adler-32 checksum. Detection requires a unique match across protected scripts. Re-import after changing the filter.

#### Install or restore an archive

Close the game. Use your own verified export and a copy of the matching game version. Supply the export root containing `.linguagacha-patches`, the archive path relative to that root and the exact game file to replace.

```powershell
.\cli.exe vn install "D:\Exports\Example_translated" "Example\Data\scene.int" "D:\Games\Example\Data\scene.int"
.\cli.exe vn uninstall "D:\Games\Example\Data\scene.int"
```

Each command handles one archive. Installation checks the patch and original hashes, saves `.lg-backup` and `.lg-installed` beside the original, then replaces it atomically. Keep both sidecars. Uninstall restores the original and removes the sidecars after verification. If the game or backup changed, automatic restoration stops. Uninstall before installing a newer patch. Older exports without current receipts need regeneration. Loose scripts and standalone Siglus exports without receipts require manual installation.

### Game updates and patch bundles

Run the following commands from the Windows app directory. Use a test copy and close the game before patching. These operations are local. The CLI reports JSON.

#### Detect an update and carry translations forward

```powershell
.\cli.exe vn snapshot "D:\Games\Example" before.json
# After updating the unpatched game
.\cli.exe vn updates before.json "D:\Games\Example"
.\cli.exe vn migrate old.lg freshly-imported.lg migrated.lg > migration.json
```

Take the snapshot before updating. SHA-256 comparisons cover supported archives, loose scripts, fonts and common executable, configuration and data files. Hidden dot directories and links are skipped. Locally edited files also appear as changes.

Import the updated game into a fresh project, then close both projects. Migration creates a new copy of the fresh project. It fills empty, unprocessed rows only when the engine, asset path, scene tag, label, kind, source and speaker agree and completed translations do not conflict. The report lists unmatched and conflicting lines. Review them, resave the boundary for the new project path if needed, then export from the migrated project.

#### Package and install

Use the same relative paths as the export. For example, if the export contains `Example\Data\story.xp3`, choose `D:\Games` as the installation root. For `Data\story.xp3`, choose `D:\Games\Example`. Keep the export at its original location until packaging so its receipts can be verified.

```powershell
.\cli.exe vn font-patch "D:\Games" "Example\Fonts\ui.ttf" "D:\Fonts\replacement.ttf" "D:\Exports\New"
.\cli.exe vn compare "D:\Exports\Old" "D:\Exports\New"
.\cli.exe vn bundle "D:\Exports\New" "D:\Bundles\Full"
.\cli.exe vn bundle "D:\Exports\New" "D:\Bundles\Changes" "D:\Exports\Old"
.\cli.exe vn apply "D:\Bundles\Full" "D:\Games"
.\cli.exe vn revert "D:\Bundles\Full" "D:\Games"
```

- Font replacement is optional. Supply a loose TTF or OTF and a replacement of the same extension that you have permission to distribute. Check glyph coverage with `vn review --font`. The engine must load that file by path. Embedded fonts and font-name overrides are outside this workflow.
- Comparison lists added, changed, removed and unchanged files. Bundles include only receipt-verified archives and fonts. Use a new output folder. The optional previous export limits output to added and changed files. Removed files are reported and left alone. Incremental bundles contain whole replacement files and require the corresponding original game files. Restore any affected older patch first. For a clean installation use the full bundle.
- Keep the bundle together. Only run trusted scripts and use trusted patches. Checksums detect mismatches but do not authenticate the author. Installation verifies the files before replacement and creates `.lg-backup` and `.lg-installed` beside each target. Keep these files for restoration.

Recipients with Windows PowerShell can use `Install.ps1` inside the bundle without LinguaGacha. Check the target first with `-WhatIf`. Local script execution policy applies.

```powershell
.\Install.ps1 -Game "D:\Games" -WhatIf
.\Install.ps1 -Game "D:\Games"
.\Install.ps1 -Game "D:\Games" -Restore
```

## 📅 Recent Updates (Upstream)
- 20261213 v0.149.0
  - Added format skills for `GALGAME` engines
    - `Bruns` [#1218](https://github.com/neavo/LinguaGacha/issues/1218) `YU-RIS` [#1215](https://github.com/neavo/LinguaGacha/issues/1215)
    - `Selene` [#1219](https://github.com/neavo/LinguaGacha/issues/1219) `Artemis` [#1221](https://github.com/neavo/LinguaGacha/issues/1221)
  - Significantly improved timing accuracy for audio translations [#1214](https://github.com/neavo/LinguaGacha/issues/1214)
  - Fixes and improvements [#1216](https://github.com/neavo/LinguaGacha/issues/1216) [#1220](https://github.com/neavo/LinguaGacha/issues/1220)

## ❓ FAQ
- Can I translate without `AGENT`\
  For built-in formats such as text files and subtitles, run batch translation in the `Workbench` or use the command line. [See steps](https://github.com/neavo/LinguaGacha/wiki/FAQEN#-can-i-translate-without-agent)

- Can I keep existing translations after a game or file update\
  In the existing project, use `Update files` in `AGENT` to keep completed translations, then translate new or changed content. [See steps](https://github.com/neavo/LinguaGacha/wiki/FAQEN#-can-i-keep-existing-translations-after-a-game-or-file-update)

## 😥 Support
- Runtime logs are stored in `log` folder
- Please attach relevant logs when reporting issues
- You can also join our groups for discussion and feedback:
  - Discord - https://discord.gg/pyMRBGse75
