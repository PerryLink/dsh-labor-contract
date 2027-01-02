# dsh-labor-contract

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit dem `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Keine Laufzeitabhängigkeiten, nur lokaler Klartext/CSV, keine Netzwerkanfragen
<!-- /automd:compat -->

![dsh-labor-contract Tool-Ergebniskarte Screenshot](docs/assets/dsh-labor-contract-tool-card-2026-12-13.png)

## Überblick

`dsh-labor-contract` ist ein lokales Plugin zur Arbeitsvertragsprüfung für DeepSeek Harness. Es prüft einzelne Klartext-Arbeitsverträge offline auf 9 gesetzliche Pflichtklauseln, Probezeit-Obergrenzen (0 / 1 / 2 / 6 Monate) und die Probezeit-Gehaltsquote (≥80 % in ganzzahligen Cent berechnet), prüft 7-spaltige Mitarbeiter-Vertrags-CSVs im Stapel auf Ablauf- und Probezeitprobleme und exportiert eine RFC-4180-CSV-Mängelliste mit SHA-256-Prüfsumme.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile web add dsh-labor-contract
```

2. Minimale Konfiguration (`cordis.patch.yml`, keine zusätzlichen Konfigurationsschlüssel nötig):

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

3. Mit dem mitgelieferten Beispiel prüfen:

```sh
node samples/quickstart/run.mjs --check
```

Deinstallation: `dsh plugin --profile web remove dsh-labor-contract`.

**Erster Chat-Prompt:** *„Prüfe diesen Arbeitsvertragsentwurf mit `labor_check` auf die 9 Pflichtklauseln, die gesetzliche Probezeit-Obergrenze und die 80-%-Gehaltsuntergrenze.“*

## Kernfunktionen

- **Prüfung der 9 Pflichtklauseln**: `labor_check` stuft jede Pflichtklausel als `present`, `attention` oder `missing` ein und fügt `disclaimer_zh` bei.
- **Probezeit-Obergrenze & Gehaltsuntergrenze**: Prüft 0 / 1 / 2 / 6 Monate Probezeit (inklusive Grenzdaten), berechnet ≥80 % Probezeitgehalt in ganzzahligen Cent und weist auf Wettbewerbsverbots-Entschädigung sowie die 2-Jahres-Grenze hin.
- **Stapelprüfung von Vertragsregistern**: `labor_batch` liest 7-spaltige UTF-8-CSVs gegen `as_of` (Standard: heute) und markiert `CONTRACT_EXPIRING` (binnen 90 Tagen), `CONTRACT_EXPIRED` sowie Probezeit-Abweichungen.
- **Nachvollziehbarer CSV-Export**: `labor_export` schreibt RFC-4180-CSVs nach `$DSH_HOME/dsh-labor-contract/exports/` mit streng auf `[A-Za-z0-9._-]` begrenzten Dateinamen und gibt `sha256` zurück.

## Funktionsweise

![dsh-labor-contract Ablaufdiagramm](docs/assets/dsh-labor-contract-flow-v5-light.svg)

`labor_check` wertet einzelne Klartextverträge deterministisch aus; `labor_batch` gleicht Mitarbeiter-CSV-Zeilen gegen Frist- und Gehaltsregeln ab; `labor_export` speichert Befunde mit SHA-256-Prüfsumme im festgelegten Exportverzeichnis.

![dsh-labor-contract Quickstart-Ausgabe](docs/assets/quickstart.png)

## Befehle, Tools & Oberfläche

Reines Host-Tool-Plugin ohne Slash-Befehle, Web-Routen oder Client-UI-Panels. Es registriert 3 Tools:

| Tool | Risikostufe | Beschreibung |
|---|---|---|
| `labor_check` | R0 schreibgeschützt | Prüft 9 Pflichtklauseln, Probezeit-Obergrenze, Gehaltsquote und Wettbewerbsverbots-Hinweise im Klartext |
| `labor_batch` | R0 schreibgeschützt | Stapelprüfung einer 7-spaltigen UTF-8-Vertrags-CSV auf Fristen und Probezeit-Abweichungen |
| `labor_export` | R1 lokaler Schreibzugriff | Exportiert Mängelliste als RFC-4180-CSV nach `$DSH_HOME/dsh-labor-contract/exports/` inkl. `sha256` |

Vollständige Parameter- und CSV-Spaltenspezifikationen siehe [docs/configuration.md](docs/configuration.md).

## Konfiguration

Es sind keine Schemastery-Konfigurationsschlüssel erforderlich. Über die Umgebungsvariable `DSH_HOME` lässt sich das übergeordnete Exportverzeichnis (`$DSH_HOME/dsh-labor-contract/exports/`) steuern. Details in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & ohne Abhängigkeiten**: Keine Laufzeitabhängigkeiten, kein Netzwerk- oder LLM-Aufruf; nur `labor_export` schreibt in `$DSH_HOME/dsh-labor-contract/exports/`.
- **Nur Klartext / CSV**: Kein direktes Parsen von PDF, DOCX oder gescannten OCR-Dokumenten.
- **Rechtliche Abgrenzung**: Deterministische Vorprüfung für HR/Recht; ersetzt keine formelle Rechtsberatung.

## Kompatibilität

| Bereich | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit `0.4.1-alpha.1` PTC-Standardmodus) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Laufzeitabhängigkeiten | Keine (Zero Dependencies) |
| Plattform | Jede DSH-fähige Umgebung (Pure ESM) |

## Erweiterungen & fortgeschrittene Nutzung

- **Stichtagsbezogene Stapelprüfung**: Mit `as_of` (z. B. `2026-12-31`) in `labor_batch` lassen sich Quartals- oder Jahresend-Verlängerungsfenster vorab simulieren.
- **Dokumenten-Pipeline**: Word-/PDF-Verträge vorgelagert in UTF-8-Klartext umwandeln und anschließend an `labor_check` übergeben.

## FAQ

**Warum wird die 80-%-Probezeitgrenze in ganzzahligen Cent berechnet?**  
Ganzzahlige Cent-Arithmetik vermeidet Gleitkomma-Rundungsfehler an exakten 80-%-Grenzwerten.

**Kann ich das Bezugsdatum für die 90-Tage-Fristwarnung anpassen?**  
Ja, über den optionalen Parameter `as_of` (`YYYY-MM-DD`) in `labor_batch`.

**Welche Dateinamenregeln gelten für `labor_export`?**  
Zum Schutz vor Path-Traversal muss der Dateiname `[A-Za-z0-9._-]` entsprechen und wird immer in `$DSH_HOME/dsh-labor-contract/exports/` abgelegt.

## Ökosystem & Interoperabilität

- Alle Tools nutzen den Namensraum `labor_*` und lassen sich mit `dsh-payroll-audit`, `dsh-attendance-check` und `dsh-legal-clause` kombinieren.
- Vollständiger PerryLink-DSH-Katalog siehe [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` führt `lint`, `typecheck`, `test`, `check:readmes` und `gate` aus. Lizenziert unter [Apache License 2.0](LICENSE) (siehe auch `NOTICE` und `THIRD-PARTY-NOTICES`). Community-Plugin, nicht mit DeepSeek verbunden.
