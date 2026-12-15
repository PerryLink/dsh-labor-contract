<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-labor-contract/main/docs/assets/dsh-labor-contract-tool-card-2026-12-13.png" width="100%" alt="dsh-labor-contract real tool-result card: the labor_check call expanded in the DeepSeek Harness Web UI, showing its input arguments and the tool's real output report">

<sub>Real screenshot (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): the Web UI rendering of the <code>labor_check</code> tool result — the sample labor-contract text as input and the tool's genuine clause-check summary as output (9 clauses present / 0 attention / 0 missing; probation 3 months against a 6-month cap; probation pay 90.00%); the same turn also carries the real <code>labor_batch</code> and <code>labor_export</code> calls. The session is a fixture built from the real tool outputs and loaded by the host, not a mockup.</sub>

# dsh-labor-contract

**Turn one labor-contract text and one employee CSV into a reviewable issue list: missing required clauses, an over-cap probation, probation pay below 80%, and contracts expired or expiring soon — then export the list as CSV.**

A purely local contract review plugin for HR and legal ops: nine required clauses, the probation cap, the 80% probation-pay floor, batch expiry and a non-compete compensation prompt, with a sha256-stamped CSV export — no network, no model call, not legal advice.

Last verified on DeepSeek Harness `dsh-v0.3.0-rc.1` (2026-12-12).

[Install](#three-step-setup) · [Configuration](#configuration) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.1--rc.3%20%3C0.4.0%20%7C%7C%20%3E%3D0.2.3--0%20%3C0.3.0--0-4B67B4?style=flat-square&labelColor=2B3245)](#compatibility)
[![npm](https://img.shields.io/npm/v/dsh-labor-contract?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-labor-contract)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-labor-contract/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-labor-contract/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0%20%3C25-339933?style=flat-square&labelColor=2B3245)](#compatibility)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-labor-contract?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-labor-contract/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-labor-contract?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-labor-contract)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-labor-contract?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-labor-contract?ref=badge)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-labor-contract)

```sh
dsh plugin --profile <profile> add dsh-labor-contract
```

</div>

<sub>Community plugin, not affiliated with DeepSeek. Canonical repository: <https://github.com/PerryLink/dsh-labor-contract> (Gitee is a mirror). Status: alpha / public-synthetic / partial / not counted / not GA — no customer contracts or real employee data, and no production-readiness or legal-compliance claim.</sub>

## What it is

`dsh-labor-contract` reads one labor contract as plain text, checks coverage of the nine required clauses, derives the probation cap from the contract term, compares probation pay against the 80% floor, and prompts for non-compete compensation and the two-year limit. It also batch-checks an employee contract CSV: probation over the cap, contracts expired or expiring within 90 days, and probation pay below 80%. Finally it writes the issue list as a CSV with a `sha256` receipt.

It checks **clause coverage, dates and ratios** only: everything runs on your machine, the source files stay read-only, and there is no network or model call.

- **Fits:** a structured pre-signing self-check by HR or legal ops; batch checks for 6–500 employees; handing a structured issue list to a reviewer; feeding a contract register.
- **Does not fit:** replacing a lawyer; deciding validity, penalties, equity, confidentiality or IP ownership; reading PDFs, scans or DOCX directly (text only); checking local minimum wage, social-insurance base or payroll tax.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-labor-contract/main/docs/assets/dsh-labor-contract-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-labor-contract/main/docs/assets/dsh-labor-contract-flow-v5-light.svg" width="100%" alt="dsh-labor-contract structure: a three-tier local review bench. 01 clause bench — the contract as plain read-only text goes through labor_check (R0); each of the nine required clauses passes two gates (keyword, concrete element) into present / attention / missing (quickstart: 9 / 0 / 0). 02 scales — the inclusive whole-month term gives the probation-cap staircase (under 3 gives 0, 3-11 gives 1, 12-35 gives 2, 36 or more and open-ended give 6); probation pay is compared in cents against the 80% floor (1080000 must stay at or above 960000, so exactly 80% passes); the non-compete clause is measured against the 24-month cap with a monthly-compensation prompt. 03 issue sheet — employees.csv (7 columns, 6 rows, as_of 2026-11-02) goes through labor_batch (R0) into four issues shown as measured versus threshold; labor_export (R1) writes those 4 rows as RFC 4180 CSV under $DSH_HOME/dsh-labor-contract/exports/labor-issues.csv and returns 566 B plus a sha256. Everything is local: no network, no model call, not legal advice">
</picture>

## Three-step setup

1. **Install** (pick one channel):

   ```sh
   # npm channel (recommended, published releases)
   dsh plugin --profile <profile> add dsh-labor-contract
   # git channel (latest main; same as git+https://github.com/PerryLink/dsh-labor-contract.git)
   dsh plugin --profile <profile> add github:PerryLink/dsh-labor-contract
   # tarball channel: pnpm pack in this repo, then
   dsh plugin --profile <profile> add ./dsh-labor-contract-<version>.tgz
   ```

   There is no build step; the installed `lib/` is the shipped artifact.

2. **Verify it is live**:

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-labor-contract
   ```

3. **Run the bundled sample** (run `pnpm build` in this repo first; one synthetic 36-month contract + six synthetic employees, compared against the golden file):

   ```sh
   node samples/quickstart/run.mjs --check
   ```

**Uninstall:** `dsh plugin --profile <profile> remove dsh-labor-contract` (or delete the line from the profile patch).

## Core capabilities

Tool names are stable API; descriptions stay in English to match runtime output.

| Tool | Purpose | Risk |
|---|---|---|
| `labor_check` | One contract: nine required clauses + probation cap + 80% probation pay + non-compete compensation prompt | R0 (read-only) |
| `labor_batch` | CSV batch: over-cap probation, expired / 90-day expiring contracts, probation pay below 80% | R0 (read-only) |
| `labor_export` | Write the issue list as quoted CSV; return path and sha256 | R1 (local write under exports only) |

- **Nine required clauses:** term, duties, location, hours/rest, pay, social insurance, labor protection, termination, dispute resolution — each with an evidence sentence and `present` / `attention` / `missing`.
- **Probation cap:** 0 / 1 / 2 / 6 months by whole contract months (end date included); returns `unknown` instead of guessing when the term cannot be parsed.
- **80% probation pay:** compared in cents; exactly 80% passes, only below is `below_80`.
- **Batch expiry:** `CONTRACT_EXPIRED` and `CONTRACT_EXPIRING` issue codes with a 90-day reminder window by default.
- **Non-compete prompt:** checks whether monthly compensation is mentioned and whether the duration exceeds two years; it does not judge enforceability.
- **Reviewable deliverable:** the exported CSV comes with a `sha256`, written under `$DSH_HOME/dsh-labor-contract/exports/`.

## Example

Paste this line into the agent:

```text
帮我核对这份劳动合同的必备条款、试用期上限和试用期工资比例，再把 6 名员工的合同批量查一遍到期和试用期问题。
```

Or call the tool surface directly:

```sh
# 1) review one contract
#    tool surface: labor_check({ text: "<contract body>" })

# 2) batch-check
#    tool surface: labor_batch({ csv: "<CSV text>", as_of: "2026-11-02" })

# 3) export the issue list
#    tool surface: labor_export({ issues: [...batch.issues], filename: "labor-issues.csv" })
```

Reproduce the bundled sample and compare with the golden file:

```sh
node samples/quickstart/run.mjs --check
```

![dsh-labor-contract quickstart terminal output](https://raw.githubusercontent.com/PerryLink/dsh-labor-contract/main/docs/assets/quickstart.png)

![dsh-labor-contract quickstart terminal output](https://raw.githubusercontent.com/PerryLink/dsh-labor-contract/main/docs/assets/dsh-labor-contract-demo.gif)

*Illustrative mockup — frames rendered from the real command output; not a screenshot.*

*The animated version of the same run.*

The sample is one synthetic 36-month contract plus six synthetic employees: all nine clauses hit; a 3-month probation (cap 6 months); probation pay 10800 / 12000 = 90%; a two-year non-compete with monthly compensation. The batch reports four issues: one over-cap probation, one expired contract, one 79.99% probation wage, and one contract expiring in 74 days. `samples/quickstart/expected/result.json` is the real stdout of `node samples/quickstart/run.mjs --json`, not hand-written; the screenshot is the real `--check` terminal output (raw capture in [`docs/assets/quickstart.log`](docs/assets/quickstart.log)).

## Input

- `labor_check`: one labor contract as **plain text** (`.txt` or a pasted body). Convert PDFs, scans or DOCX to text first; this package does no OCR and does not parse binary documents.
- `labor_batch`: a UTF-8 CSV with the fixed header
  `employee,position,contract_start,contract_end,probation_months,monthly_salary,probation_salary`.
  - `probation_salary` is optional; without it the 80% check is skipped.
  - Dates are `YYYY-MM-DD`; `contract_end` also accepts the Chinese open-ended keyword shown below.
  - Amounts use `1234.56`; no `¥`, spaces or Chinese units.
- `labor_export`: an issue array (normally `labor_batch`'s `issues`) and a safe filename.
- All inputs are read-only.

Accepted `contract_end` values:

```text
2026-12-31
无固定期限
```

| Column | Required | Notes |
|---|---|---|
| `employee` | yes | Name or employee ID |
| `position` | yes | Job title |
| `contract_start` | yes | `YYYY-MM-DD` |
| `contract_end` | yes | `YYYY-MM-DD` or the open-ended keyword |
| `probation_months` | yes | Non-negative integer, months |
| `monthly_salary` | yes | Agreed regular monthly wage in CNY, max 2 decimals |
| `probation_salary` | no | Probation monthly wage; omit to skip the 80% check |

```csv
employee,position,contract_start,contract_end,probation_months,monthly_salary,probation_salary
陈一（合成）,前端工程师,2026-01-01,2028-12-31,3,12000,10800
```

## Output

- `labor_check`: `clauses` (9 items, each `present` / `attention` / `missing` with an evidence sentence and a hint), `summary`, `term`, `probation`, `probation_pay`, `non_compete`, and `disclaimer_zh`.
- `labor_batch`: `as_of`, `rows`, `issues`, `due.expired` / `due.expiring`, `summary.by_code`.
- `labor_export`: CSV path, row count, bytes and `sha256`, written under `$DSH_HOME/dsh-labor-contract/exports/`.
- Dates are `YYYY-MM-DD`; money is compared in integer cents to avoid floating-point drift.

## Decision rules

### Nine required clauses

Term, duties, location, hours/rest, pay, social insurance, labor protection, termination, dispute resolution.

Each item is one of:

- `present`: the clause and its specifics are visible (dates, position, city, amount, insurance types, notice/compensation, arbitration path).
- `attention`: the clause keyword exists but specifics are missing (for example a “Contract term” heading with no dates).
- `missing`: no keyword for that clause at all.

This is a keyword/pattern heuristic, **not** contract interpretation. A clause can look complete and still be invalid; a different drafting style can also be misclassified. Human review is required.

### Probation cap

Based on whole contract months (end date included):

| Contract term | Probation cap |
|---|---|
| Under 3 months | No probation |
| 3 months to under 1 year | 1 month |
| 1 year to under 3 years | 2 months |
| 3 years or more / open-ended | 6 months |
| Task-based completion | No probation |

Boundaries use inclusive whole months: 2026-01-01 to 2026-03-31 is 3 months; to 2026-03-30 is 2 whole months. If the term cannot be parsed the result is `unknown`, never a guess.

### 80% probation pay

`labor_check` extracts the probation wage and the regular monthly wage, then compares in cents: below 80% only when `probation × 100 < regular × 80`; exactly 80% passes. `labor_batch` applies the same rule per row. **The local minimum wage is a separate test this package cannot know** — check it for your city.

### Non-compete prompt

When a non-compete clause is detected, it checks whether monthly compensation is mentioned and whether the duration exceeds two years; either failure is `attention`. It does not judge whether the non-compete is enforceable.

### Batch expiry

With `as_of` (default today):

- `contract_end < as_of`: `CONTRACT_EXPIRED`, listed in `due.expired`.
- `0 ≤ contract_end - as_of ≤ 90`: `CONTRACT_EXPIRING`, listed in `due.expiring`.
- `contract_end` is the open-ended keyword: no expiry check; the probation cap is 6 months.

The 90-day window is this package's reminder default, not a statutory notice period. Change `EXPIRING_WINDOW_DAYS` in `src/core/labor.ts` and rebuild to tune it.

## Configuration

This plugin has no profile-level config keys (`cordis.patch.yml` only inserts the plugin itself); every tunable is a per-call tool parameter:

```yaml
- insert:
    - id: dsh-labor-contract
      name: 'dsh-labor-contract'
```

| Parameter | Default | Meaning |
|---|---|---|
| `text` | (required, `labor_check`) | Labor contract plain text; read-only, no OCR |
| `csv` | (required, `labor_batch`) | Employee contract CSV text, fixed header, comma separated |
| `as_of` | today | `labor_batch` expiry reference date, `YYYY-MM-DD` |
| `issues` | (required, `labor_export`) | Issue array, normally `labor_batch`'s `issues` |
| `filename` | derived from the date | `labor_export` filename, `[A-Za-z0-9._-]` only; always written under `$DSH_HOME/dsh-labor-contract/exports/` |

## FAQ

<details>
<summary>Is this legal advice?</summary>

No. It only checks clause coverage, dates and ratios and returns an explicit `disclaimer_zh`. Consult a qualified lawyer or your local human-resources/social-security authority for compliance decisions.

</details>

<details>
<summary>Can it read PDF / DOCX / scans?</summary>

No. It accepts plain text only. Convert the contract with a tool you trust first; scans also need OCR. This package never calls the network or an OCR service.

</details>

<details>
<summary>Are probation months calendar months or days?</summary>

Whole months with the end date included. `contractTermMonths` adds one day to the end, takes the month difference and corrects by day: 2026-01-01..2026-03-31 = 3 months. The probation value itself accepts months/days/years; days are converted at 30 days per month, so 45 days is compared as 1.5 months.

</details>

<details>
<summary>Is the 80% floor pre-tax or post-tax?</summary>

It compares the two amounts written in the contract, without tax, social insurance or housing-fund deductions. Use the same basis for `monthly_salary` and `probation_salary`.

</details>

<details>
<summary>Why a 90-day expiry window?</summary>

It is this package's default renewal reminder, not a statutory value. Change `EXPIRING_WINDOW_DAYS` in `src/core/labor.ts`, rebuild, then regenerate the golden file and screenshot.

</details>

<details>
<summary>Does it upload contracts or call a model?</summary>

No. All three tools are local code: no network, no upload, no model call. `labor_export` writes only under `$DSH_HOME/dsh-labor-contract/exports/`.

</details>

## Permissions & data

- **Read:** the contract text and employee CSV the user names (sample: `samples/quickstart/input/`); nothing else.
- **Write:** `$DSH_HOME/dsh-labor-contract/exports/` only (`labor_export`); source files are untouched.
- **Network:** no.
- **External systems:** none.

`labor_check` and `labor_batch` are **R0** (read-only). `labor_export` is **R1** (local write under `$DSH_HOME/dsh-labor-contract`). `DSH_LABOR_CONTRACT_HOME` can override the local write root for tests; the default is exactly `$DSH_HOME/dsh-labor-contract`.

## Known limitations

- **Not legal advice:** no validity, severance, penalty or enforceability determinations.
- **Text only:** no PDF/DOCX/OCR and no binary parsing.
- **Keyword heuristics:** synonyms, table layouts and merged clauses can misclassify `present` / `attention` / `missing`; human review is required.
- **Probation cap by term only:** does not model the “one probation per employer per employee” rule, dispatch staffing or part-time work.
- **80% compares two contract amounts:** local minimum wage, social-insurance base, tax and pre/post-tax basis are out of scope.
- **Non-compete is a prompt only:** no reasonableness test for scope, geography or role.
- **90-day window is a local default:** not a statutory notice period.
- Exported CSV uses RFC 4180 quoting and neutralises Excel formula prefixes with a leading `'` (plain numbers stay numeric).
- **Public/synthetic samples only:** alpha/partial, not counted, no GA or production-readiness claim.

## Acceptance evidence

Public/synthetic fixtures live in `samples/quickstart/`; `ACCEPTANCE.csv` records nine public checks plus one quickstart golden row. Every row is `counted=false` except the quickstart row.

| req_id | metric | threshold | actual | pass | source | counted |
|---|---|---|---|---|---|---|
| LABOR-A01 | nine required clauses present | 9/9 | 9/9 | true | public/synthetic | false |
| LABOR-A02 | missing clauses detected | 9 | 9 | true | public/synthetic | false |
| LABOR-A03 | probation cap boundary | ok/over/over | ok/over_limit/over_limit | true | public/synthetic | false |
| LABOR-A04 | 80% probation-pay boundary | ok/below_80 | ok/below_80 | true | public/synthetic | false |
| LABOR-A05 | 6-person batch issues | 4 | 6rows/4issues | true | public/synthetic | false |
| LABOR-A06 | expiry window | 1expired/1expiring | 1expired/1expiring | true | public/synthetic | false |
| LABOR-A07 | invalid date error | E_LABOR_DATE_INVALID | E_LABOR_DATE_INVALID | true | public/synthetic | false |
| LABOR-A08 | export path safety | E_LABOR_PATH_INVALID | E_LABOR_PATH_INVALID | true | public/synthetic | false |
| LABOR-A09 | export sha256/bytes | matches file | ok | true | public/synthetic | false |
| PS1-QS01 | quickstart golden | 1/1 | 1 | true | synthetic/quickstart | true |

*Fixture-backed rows, not a customer run; no output is invented.* See [EVIDENCE.md](EVIDENCE.md) for the environment and per-command results; past evidence runs live under `evidence/`.

## Compatibility

| Surface | Status |
|---|---|
| Harness | `dsh >=0.2.1-rc.3 <0.4.0 \|\| >=0.2.3-0 <0.3.0-0` |
| Node | `>=24.9.0 <25` |
| Platforms | All; local files only |
| Data | No network, no model call, no upload |

## Ecosystem & quality

- [Gitee mirror](https://gitee.com/perrylink/dsh-labor-contract) (synced mirror; GitHub is canonical)
- [dshfind plugin page](https://dshfind.com/plugins/PerryLink/dsh-labor-contract) (installs and ranking)
- [Domain index](https://perrylink.github.io/dsh-plugins/) (the PerryLink plugin catalogue)
- Related family plugins: [dsh-legal-intake](https://github.com/PerryLink/dsh-legal-intake) (legal request intake and ledger), [dsh-contract-renewal](https://github.com/PerryLink/dsh-contract-renewal) (contract expiry / renewal window), [dsh-pim-lint](https://github.com/PerryLink/dsh-pim-lint) (CSV validation tools)

## Development

```sh
pnpm install --frozen-lockfile
pnpm build && pnpm lint && pnpm typecheck
node --test test/*.test.mjs
node scripts/gate.mjs
```

The README hero is now a **real tool-result-card screenshot**, `docs/assets/dsh-labor-contract-tool-card-2026-12-13.png`: the tool's genuine output on the shipped `samples/quickstart` sample was turned by `make-session.mjs` into a host-validated v4 session fixture, rendered by the DSH v0.3.0-rc.1 Web UI in an isolated `DSH_HOME`, and captured with Playwright (2026-12-13; capture pipeline: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). The generated older hero, flow and demo images stay in `docs/assets/` for external links.

Current version `0.2.10` · 32 tests pass (`node --test test/*.test.mjs`). The README images are generated programmatically by [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) (Python/Pillow; the hero banner is a 1440x576 webp in zh/en x light/dark, the structure diagram is a hand-written 1100x660 SVG in light and dark, and its numbers are read from the quickstart golden file) and can be re-run at any time.

Topics: `deepseek-harness`, `dsh`, `dsh-plugin`, `labor`, `contract`, `hr`, `probation`, `compliance`, `perrylink`

## Family & thanks

This project is a member of the DeepSeek Harness plugin family maintained by [PerryLink](https://github.com/PerryLink) (all Apache-2.0). If this plugin helps you, **a star makes it easier for the next person to find it** — nothing is gated behind it.

- [@PerryLink](https://github.com/PerryLink) — creator and maintainer: clause coverage, the probation cap and 80% ratio checks, the batch expiry pipeline, the quickstart golden sample and acceptance evidence, and the five-language docs.

<details>
<summary>Expand all plugins</summary>

| Plugin | Status |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 FROZEN — see the repo README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRED — see the repo README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 FROZEN — see the repo README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 FROZEN — see the repo README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 FROZEN — see the repo README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 FROZEN — see the repo README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 FROZEN — see the repo README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 FROZEN — see the repo README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 FROZEN — see the repo README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 FROZEN — see the repo README |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 FROZEN — see the repo README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 FROZEN — see the repo README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRED — see the repo README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRED — see the repo README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## License

[LICENSE](LICENSE) (Apache License 2.0) © 2026 dsh-labor-contract contributors. See also `NOTICE` and `THIRD-PARTY-NOTICES`.

<p align="center"><sub>Apache-2.0 · Community plugin, not affiliated with DeepSeek.</sub></p>
