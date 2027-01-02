# Labor Contract Review (`dsh-labor-contract`)

A pure local labor-contract screening plugin for DeepSeek Harness: check a single plain-text labor contract for 9 statutory mandatory clauses, probation duration caps (0 / 1 / 2 / 6 months), and the 80% probation pay floor (computed in integer cents), batch-audit a 7-column employee contract CSV for expiration and probation anomalies, and export an RFC 4180 CSV issue list with a SHA-256 checksum.

## What It Solves

- **Clause omissions in contract drafts**: `labor_check` classifies the 9 mandatory clauses as `present`, `attention`, or `missing` with an explicit disclaimer.
- **Probation cap and pay-floor errors**: Enforces 0 / 1 / 2 / 6-month probation caps (inclusive of boundary dates), validates ≥80% probation pay in integer cents, and flags non-compete monthly compensation and 2-year cap notes.
- **Missed renewal windows**: `labor_batch` scans a 7-column UTF-8 CSV against `as_of` (default today) to flag `CONTRACT_EXPIRING` (within 90 days), `CONTRACT_EXPIRED`, and probation anomalies.
- **Auditable handoff**: `labor_export` writes RFC 4180 CSV reports to `$DSH_HOME/dsh-labor-contract/exports/` and returns a `sha256` digest.

## Quick Flow

1. Install: `dsh plugin --profile web add dsh-labor-contract`
2. Ask in chat:
   > Review this employment contract draft with `labor_check` for the 9 mandatory clauses, statutory probation cap, and 80% probation pay floor, then batch-check our 6-employee CSV.
3. Export the reviewable CSV issue list with `labor_export` when ready.

## Security & Scope

- **Offline & zero dependencies**: No network calls and no external LLM calls; inputs are read-only in memory, and only `labor_export` writes inside `$DSH_HOME/dsh-labor-contract/exports/` with strict `[A-Za-z0-9._-]` filename validation.
- **Supported formats**: UTF-8 plain text and 7-column CSV only (no direct PDF, DOCX, or OCR parsing).
- **Advisory boundary**: Deterministic rule screening to assist HR/legal review; does not constitute formal legal advice.
