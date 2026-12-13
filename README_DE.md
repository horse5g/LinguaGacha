<div align=center>
  <img width="640px"  alt="hero-wide-v1" src="https://github.com/user-attachments/assets/ca23dd6d-a676-4c6b-a33e-0a2687bff534" />
</div>
<div align=center>
  <a href="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml"><img alt="Build Windows x64" src="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
</div>
<p align='center'>All-in-One-Übersetzungs-AGENT Harness · Ein Klick · Hohe Qualität · Alle Formate</p>
<p align='center'>Comics Spiele Audio &amp; Video E-Books · PDF EPUB ASMR MANGA COMIC RPGGAME GALGAME</p>

## 🌍 README
- [ [中文](./README.md) | [English](./README_EN.md) | [日本語](./README_JA.md) | [한국어](./README_KO.md) | [Deutsch](./README_DE.md) | [Português](./README_PT.md) | [Tiếng Việt](./README_VI.md) ]

## Was dieser Fork ergänzt

**[horse5g/LinguaGacha](https://github.com/horse5g/LinguaGacha)** · [Windows x64](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml) · [Formate und Grenzen (Englisch)](./README_EN.md#visual-novel-scene-files) · [Desktop und CLI (Englisch)](./README_EN.md#visual-novel-tools)

Dieser Fork von [neavo/LinguaGacha](https://github.com/neavo/LinguaGacha) erweitert die Übersetzung von Visual Novels. Wähle einen unterstützten Spielordner, übersetze die extrahierten Dialoge in der Workbench und erzeuge Ersatzarchive. Das Entpacken und Packen der Skripte übernimmt die Anwendung.

| Engine | Archive im Spielordner | Einzelne Skripte |
| --- | --- | --- |
| CatSystem2 | KIF `.int` | `.cst` |
| Artemis | PF2 / PF6 / PF8 `.pfs`, `.pfs.001` | `.ast`, `.asb`, `.artemis.txt` |
| SiglusEngine | `Scene.pck` | — |
| KiriKiri / KAG / KiriKiri Z | `.xp3` | `.ks`, `.scn` |
| AdvHD / WillPlus | `.arc` | `.ws2` |

Beim Ordnerimport sucht die Anwendung nach SiglusEngine-Profilen und Schlüsseln, erkennt KAG SimpleCrypt und prüft die unterstützten XP3-Filter.

**Schatztruhe → Visual-Novel-Werkzeuge** · `cli.exe vn --help`

- Dialogfelder erkennen, lokale Schriften testen und das Projekt auf Überläufe prüfen. [Spielversionen vergleichen, Übersetzungen übertragen und inkrementelle Windows-Patches erstellen](README_EN.md#game-updates-and-patch-bundles).
- Prüfe vor der Übersetzung die Kompatibilität. In gespeicherten Projekten kannst du abweichende Namen und Dialoge finden, Begriffe mit einem JSON-Wörterbuch abgleichen und eine Schrift auf fehlende Zeichen prüfen.
- Die Dialogvorschau zeigt den Kontext. Statische KAG-Verweise führen auch in andere Skripte. Überlaufwarnungen sind standardmäßig deaktiviert. Ein spielspezifischer Patch kann die Maße vorgeben, oder du kannst über **Textbereich festlegen** den Dialogbereich auf einem Screenshot markieren.
- Der Export prüft geänderte Skripte und kann geprüfte Archive wiederverwenden. Installiere einzelne Archive oder stelle ihre Sicherung wieder her. Teste mit einer Spielkopie. Die Unterstützung verschlüsselter Archive hängt von der Spielversion ab.

Bewahre `.linguagacha-patches` im Exportordner auf. Importiere ältere KAG-Skripte erneut, damit neue Auswahlziele erkannt werden.

**[Windows x64 · GitHub Actions](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml)** — Wähle einen erfolgreichen Build für den gewünschten Commit und lade das Artefakt `LinguaGacha-Windows-x64` herunter. Entpacke die darin enthaltene portable ZIP-Datei.

## 📢 Überblick (Originalprojekt)
- [LinguaGacha](https://github.com/neavo/LinguaGacha) (/ˈlɪŋɡwə ˈɡɑːtʃə/), ein auf Übersetzung spezialisiertes `AGENT Harness` der nächsten Generation
- `Ein Klick`
  - Original rein, Übersetzung raus
  - Vollautomatisch zwischen Sprachen übersetzen, ganz ohne manuelle Eingriffe
- `Hohe Qualität`
  - Freie Ausgabe ohne Einschränkungen
  - Für jede Art von Inhalt auf bestmögliche Übersetzungsqualität abgestimmt
  - Mit intelligenter Terminologieverwaltung und Korrektur passen Sie die Übersetzung in einem kurzen Dialog an Ihre Vorlieben an
- `All-in-One`
  - Rollenspiel: An jeder beliebigen Stelle in eine Originalfigur schlüpfen und die Handlung weiterspielen
  - Übersetzt einfach alles – Comics, Spiele, E-Books, Audio & Video: Was Sie sich vorstellen können, lässt sich auch übersetzen

> <img width="1600" alt="Helles Design" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/light.jpg" />

> <img width="1600" alt="Dunkles Design" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/dark.jpg" />

> [!IMPORTANT]
> - Wenn Sie ein mit [LinguaGacha](https://github.com/neavo/LinguaGacha) übersetztes Werk veröffentlichen, müssen Sie [LinguaGacha](https://github.com/neavo/LinguaGacha) an gut sichtbarer Stelle nennen!
> - Der Autor behält sich alle Rechte vor. Der Quellcode dient ausschließlich der Veranschaulichung. Integration, Änderung, Verbreitung, Weiterverkauf und Weiterentwicklung sind in jeder Form untersagt!

## ✨ Ergebnisvorschau (vollautomatisch übersetzt, ohne manuelle Eingriffe)
<table>
  <tbody>
    <tr><td><details open><summary><b>🗯️ Comics</b></summary><br><img width="1280" alt="Bilder" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/image.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎬 Video</b></summary><br><img width="1280" alt="Video" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/video.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎧 Audio</b></summary><br><img width="1280" alt="Audio" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/audio.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎮 Spiele</b></summary><br><img width="1280" alt="Spiele" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/game.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>📚 E-Books</b></summary><br><img width="1280" alt="E-Books" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/book.png" /></details></td></tr>
  </tbody>
</table>

> [!TIP]
> Theoretisch lassen sich alle Dateiformate, Inhaltsformen und Spiel-Engines übersetzen, einschließlich, aber nicht beschränkt auf die folgende Liste:

- Untertitel
  - `.srt` `.ass` `.ssa` `.vtt` `.lrc`
- Dokumente & E-Books
  - `.md` `.txt` `.pdf` `.epub` `.xlsx`
- Comics & Bilder
  - `Manga` `US-Comics` `Schwarz-Weiß` `Farbe` `Horizontaler Text` `Vertikaler Text`
- Audio & Video
  - `ASMR` `Anime` `Filme & Serien` `Motion Comics`
- Spiel-Engines
  - `MTool` `Tyrano` `Godot` `RenPy` `WOLFRPG` `GALGAME` `RPGMAKER` `ACTION GAME MAKER`
  - `Unity` `Naninovel` `Kirikiri` `SRPG Studio` `RPG Developer Bakin` `RealLive` `Escude`
  - `Bruns` `YU-RIS` `Selene` `Artemis` `LiveMaker`

## 🛸 Erste Schritte (Originalprojekt)
- Laden Sie die Anwendung von der [Release-Seite](https://github.com/neavo/LinguaGacha/releases) herunter
  - Windows:
    - Laden Sie je nach CPU-Typ `*_Windows_x64.zip` oder `*_Windows_arm64.zip` herunter
    - Entpacken Sie das Archiv und starten Sie die Anwendung per Doppelklick auf `app.exe`
  - <details>
    <summary>macOS:</summary>
    - Laden Sie je nach CPU-Typ `*_macOS_x64.dmg` oder `*_macOS_arm64.dmg` herunter
    - Ziehen Sie die Anwendung in den Programme-Ordner, starten Sie sie aber noch nicht
    - Öffnen Sie das Terminal, geben Sie `sudo xattr -rd com.apple.quarantine /Applications/LinguaGacha.app` ein und drücken Sie die Eingabetaste
    - Geben Sie Ihr Systempasswort ein und schließen Sie das Terminal. Sie können die Anwendung jetzt normal starten
    </details>
  - <details>
    <summary>Linux:</summary>
    - Laden Sie je nach CPU-Typ `*_Linux_x64.AppImage` oder `*_Linux_arm64.AppImage` herunter
    - Erteilen Sie mit `chmod +x LinguaGacha*.AppImage` die Ausführungsberechtigung
    - Führen Sie `./LinguaGacha*.AppImage` aus
    </details>
- Besorgen Sie sich Zugang zu einer zuverlässigen KI-Modellschnittstelle, zum Beispiel [ [DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeek) ]
- Starten Sie die Anwendung, ziehen Sie die `zu übersetzenden Dateien oder Ordner` in das `AGENT`-Eingabefeld und drücken Sie die Eingabetaste!

## 📝 Anleitungen
- **Einstieg**
  - [Grundlagen-Tutorial](https://github.com/neavo/LinguaGacha/wiki/BasicTutorial)　`👈 Schritt für Schritt erklärt, für Einsteiger empfohlen`
  - [Modellverwaltung](https://github.com/neavo/LinguaGacha/wiki/ModelManagement)　　[DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeek)　　[Unterstützte Dateiformate](https://github.com/neavo/LinguaGacha/wiki/SupportedFileFormat)
- **Funktionen**
  - [AGENT](https://github.com/neavo/LinguaGacha/wiki/Agent)　　[Korrekturlesen](https://github.com/neavo/LinguaGacha/wiki/Proofreading)　　[Glossar](https://github.com/neavo/LinguaGacha/wiki/Glossary)　　[Textschutz](https://github.com/neavo/LinguaGacha/wiki/TextPreserve)　　[Textersetzung](https://github.com/neavo/LinguaGacha/wiki/Replacement)
  - [Benutzerdefinierte Prompts](https://github.com/neavo/LinguaGacha/wiki/CustomPrompt)　　[Funktionseinstellungen](https://github.com/neavo/LinguaGacha/wiki/Settings)　　[MTool-Optimierer](https://github.com/neavo/LinguaGacha/wiki/MToolOptimizer)　　[Befehlszeilenmodus](https://github.com/neavo/LinguaGacha/wiki/CLIMode)　　[Erweiterte Funktionen](https://github.com/neavo/LinguaGacha/wiki/AdvancedFeatures)
- **Bewährte Vorgehensweisen**
  - [Bewährte Vorgehensweisen für hochwertige Übersetzungen von Audio und Videos](https://github.com/neavo/LinguaGacha/wiki/Media)
  - [Bewährte Vorgehensweisen für hochwertige Übersetzungen von Comics und Bildern](https://github.com/neavo/LinguaGacha/wiki/Image)
  - [Bewährte Vorgehensweisen für hochwertige Übersetzungen von Godot-Spielen](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForGodot)
  - [Bewährte Vorgehensweisen für hochwertige Übersetzungen von RenPy-Spielen](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRenPy)
  - [Bewährte Vorgehensweisen für hochwertige Übersetzungen von Tyrano-Spielen](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForTyrano)
  - [Bewährte Vorgehensweisen für hochwertige Übersetzungen von WOLFRPG-Spielen](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForWOLFRPG)
  - [Bewährte Vorgehensweisen für hochwertige Übersetzungen von RPGMAKER-Spielen](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRPGMaker)
- Ausführlichere Informationen zu den Funktionen finden Sie im [Wiki](https://github.com/neavo/LinguaGacha/wiki)

## 📅 Neueste Updates (Originalprojekt)
- 20261213 v0.149.0
  - Neue Format-Skills für `GALGAME`-Engines
    - `Bruns` [#1218](https://github.com/neavo/LinguaGacha/issues/1218) `YU-RIS` [#1215](https://github.com/neavo/LinguaGacha/issues/1215)
    - `Selene` [#1219](https://github.com/neavo/LinguaGacha/issues/1219) `Artemis` [#1221](https://github.com/neavo/LinguaGacha/issues/1221)
  - Deutlich präzisere Zeitangaben bei Audioübersetzungen [#1214](https://github.com/neavo/LinguaGacha/issues/1214)
  - Fehlerbehebungen und Verbesserungen [#1216](https://github.com/neavo/LinguaGacha/issues/1216) [#1220](https://github.com/neavo/LinguaGacha/issues/1220)

## ❓ FAQ
- Kann ich ohne `AGENT` übersetzen\
  Integrierte Formate wie Textdateien und Untertitel lassen sich im `Arbeitsbereich` oder über die Befehlszeile im Stapel übersetzen. [Anleitung](https://github.com/neavo/LinguaGacha/wiki/FAQ#-可以不使用-agent-翻译吗)

- Kann ich vorhandene Übersetzungen nach einem Spiel- oder Dateiupdate behalten\
  Wähle im bestehenden Projekt in `AGENT` die Option `Dateien aktualisieren`, um abgeschlossene Übersetzungen zu behalten. Übersetze anschließend neue oder geänderte Inhalte. [Anleitung](https://github.com/neavo/LinguaGacha/wiki/FAQ#-游戏或文件更新后能保留已有译文吗)

## 😥 Probleme melden
- Laufzeitprotokolle werden unter anderem im Ordner `log` im Stammverzeichnis der Anwendung gespeichert
- Fügen Sie diese Protokolldateien bitte Ihrer Fehlermeldung bei
- Sie können auch unseren Gruppen beitreten, um sich auszutauschen und Feedback zu geben
  - QQ - 41763231⑥
  - Discord - https://discord.gg/pyMRBGse75
