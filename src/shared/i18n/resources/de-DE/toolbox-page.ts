import { zh_cn_toolbox_page } from "../zh-CN/toolbox-page";
import type { LocaleMessageSchema } from "../../types";

export const de_de_toolbox_page = {
  title: "Schatztruhe",
  vn: {
    choice: "Auswahl",
    system: "System",
    speaker: "Sprecher",
    other: "Sonstige",
    dialogue: "Dialog",
    unnamed: "Ohne Namen",
    ambiguous: "Mehrere Filter passen",
    key: "Schlüssel oder Filter prüfen",
    damaged: "Skript beschädigt oder nicht unterstützt",
    missing_codec: "Datei oder Codec fehlt",
    profile: "Profil",
    key_present: "Schlüssel erkannt",

    patches: "Patches",
    game: "Spielarchiv",
    patch: "Erstellter Patch",
    install: "Patch installieren",
    restore: "Original wiederherstellen",
    backup: "Sicherung",
    installed: "Patch installiert",
    restored: "Original wiederhergestellt",
    patch_hint:
      "Schließe das Spiel und wähle das Archiv im Spielordner. Wähle zur Installation auch den passenden Patch im ursprünglichen Exportordner.",
    replace: "Dieses Spielarchiv sichern und ersetzen?",
    revert: "Den installierten Patch durch die geprüfte Sicherung ersetzen?",

    review: "Übersetzung prüfen",
    project: "Projekt (.lg)",
    font: "Schrift (.ttf oder .otf, optional)",
    terms: "Begriffe (.json, optional)",
    run_review: "Prüfung starten",
    processed: "Übersetzte Zeilen",
    conflicts: "Uneinheitliche Übersetzungen",
    terminology: "Abweichende Begriffe",
    missing: "Fehlende Zeichen",
    more: "Mehr anzeigen",

    title: "Visual-Novel-Werkzeuge",
    description: "Spiele und Übersetzungen prüfen und Patches verwalten",
    inspect: "Kompatibilität",
    folder: "Spielordner",
    choose: "Durchsuchen",
    scan: "Spiel prüfen",
    copy: "JSON kopieren",
    rows: "Zeilen",
    skipped: "Übersprungene Skripte",
    fonts: "Schriftarten",
    empty: "Keine unterstützten Skripte oder Schriftarten gefunden",
    readable: "Lesbar",
    failed: "Fehler",
    unsupported: "Nicht unterstützt",
    no_dialogue: "Kein Dialog",
  },
  entries: {
    game_font: {
      description: "Godot · RenPy · Tyrano · WOLFRPG · RPGMAKER MV/MZ",
    },
    translation_transfer: {
      description:
        "Abgeschlossene Übersetzungen in ein anderes Projekt übertragen, häufig für Aktualisierungen von Inhalten wie Romanen oder Spielen",
    },
  },
} satisfies LocaleMessageSchema<typeof zh_cn_toolbox_page>;
