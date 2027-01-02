# dsh-labor-contract

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Zero runtime dependencies, local plain-text/CSV only, no network calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **2,870** (2026-11-02 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-labor-contract); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

![dsh-labor-contract tool result card screenshot](docs/assets/dsh-labor-contract-tool-card-2026-12-13.png)

## Overview

`dsh-labor-contract` is a local labor contract review plugin for DeepSeek Harness. It checks single plain-text labor contracts for 9 mandatory clauses, statutory probation caps (0 / 1 / 2 / 6 months), and probation pay ratios (≥80% computed in integer cents), batch-audits 7-column employee contract CSVs for expiration and probation issues, and exports an RFC 4180 CSV issue list with a SHA-256 digest.

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile web add dsh-labor-contract
```

2. Minimal configuration (`cordis.patch.yml`, no plugin-level keys required):

```yaml
- insert:
    - id: dsh-labor-contract
      name: dsh-labor-contract
```

3. Verify with the bundled sample:

```sh
node samples/quickstart/run.mjs --check
```

Uninstall with `dsh plugin --profile web remove dsh-labor-contract`.

**First-run chat prompt:** *"Review this employment contract draft with `labor_check` for the 9 mandatory clauses, statutory probation cap, and 80% probation pay floor."*

## Core Capabilities

- **9 Mandatory Clause Checks**: `labor_check` classifies each statutory clause as `present`, `attention`, or `missing` and attaches `disclaimer_zh`.
- **Probation Cap & Pay Ratio Validation**: Enforces 0 / 1 / 2 / 6-month probation caps (inclusive of end dates), checks ≥80% probation pay in integer cents, and flags non-compete monthly compensation and 2-year cap notes.
- **Batch Contract Ledger Audit**: `labor_batch` inspects 7-column UTF-8 CSVs against `as_of` (default today) to flag `CONTRACT_EXPIRING` (within 90 days), `CONTRACT_EXPIRED`, and probation anomalies.
- **Auditable CSV Export**: `labor_export` writes RFC 4180 CSV files under `$DSH_HOME/dsh-labor-contract/exports/` with strict `[A-Za-z0-9._-]` filename validation and returns `sha256`.

## How It Works

![dsh-labor-contract workflow diagram](docs/assets/dsh-labor-contract-flow-v5-light.svg)

`labor_check` evaluates single plain-text contracts deterministically; `labor_batch` scans employee CSV rows for expiration windows and probation rules; `labor_export` persists review findings into the scoped export directory with a SHA-256 checksum.

![dsh-labor-contract quickstart terminal output](docs/assets/quickstart.png)

## Commands, Tools & UI

This is a host-only tool plugin with no slash commands, web routes, or client UI slots. It registers 3 tools:

| Tool | Risk Level | Description |
|---|---|---|
| `labor_check` | R0 read-only | Checks 9 mandatory clauses, probation cap, probation pay ratio, and non-compete hints on plain text |
| `labor_batch` | R0 read-only | Batch-checks a 7-column UTF-8 employee CSV for expiration windows and probation anomalies |
| `labor_export` | R1 local write | Exports issue rows to RFC 4180 CSV under `$DSH_HOME/dsh-labor-contract/exports/` with `sha256` |

See [docs/configuration.md](docs/configuration.md) for full parameter and CSV column details.

## Configuration

No Schemastery configuration keys are required. Set `DSH_HOME` to control the parent directory for `$DSH_HOME/dsh-labor-contract/exports/`. See [docs/configuration.md](docs/configuration.md) for the complete reference.

## Security Boundaries, Permissions & Known Limitations

- **Offline & Zero Dependencies**: Zero runtime dependencies, no network or LLM calls; inputs are read-only in memory and only `labor_export` writes inside `$DSH_HOME/dsh-labor-contract/exports/`.
- **Plain-Text / CSV Only**: Does not parse PDF, DOCX, or OCR scans directly.
- **Advisory Boundary**: Deterministic rule screening only; output supports HR/legal review and does not constitute formal legal advice.

## Compatibility

| Dimension | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Runtime Dependencies | None (zero runtime dependencies) |
| Platform | Any environment running DSH (pure ESM) |

## Extensions & Advanced Usage

- **Point-in-Time Batch Checks**: Pass `as_of` (e.g., `2026-12-31`) to `labor_batch` to preview upcoming quarter-end or year-end renewal windows.
- **Document Pipeline Composition**: Convert Word or PDF contracts to plain UTF-8 text upstream before feeding them to `labor_check`.

## FAQ

**Why is the 80% probation pay check computed in integer cents?**  
Integer-cent arithmetic prevents floating-point rounding drift around exact 80% boundary values.

**Can I customize the reference date for the 90-day expiration window?**  
Yes. Pass the optional `as_of` (`YYYY-MM-DD`) argument to `labor_batch`.

**What filename rules apply to `labor_export`?**  
To prevent path traversal, filenames must match `[A-Za-z0-9._-]` and are always written inside `$DSH_HOME/dsh-labor-contract/exports/`.

## Ecosystem & Interoperability

- All tools are namespaced under `labor_*` with no host surface conflicts. Pairs well with [dsh-payroll-audit](https://github.com/PerryLink/dsh-payroll-audit), [dsh-attendance-check](https://github.com/PerryLink/dsh-attendance-check), and [dsh-legal-clause](https://github.com/PerryLink/dsh-legal-clause).
- See [docs/family.md](docs/family.md) for the full 99-plugin PerryLink DSH catalog.

## Development & License

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` runs `lint`, `typecheck`, `test`, and `gate`. Licensed under [Apache License 2.0](LICENSE) (see also `NOTICE` and `THIRD-PARTY-NOTICES`). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
