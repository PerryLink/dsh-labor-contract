export interface LaborRuleSnapshot {
  readonly snapshotId: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly localAvgMonthlyWageCapText: string;
  readonly maxProbationMonthsByTerm: Readonly<{ short: number; medium: number; long: number }>;
}

export interface LaborContractReviewInput {
  readonly contractTermMonths: number;
  readonly probationMonths: number;
  readonly monthlySalaryText: string;
  readonly tenureYears: number;
}

export interface LaborCheckOutcome {
  readonly probationCompliant: boolean;
  readonly maxAllowedProbationMonths: number;
  readonly estimatedSeveranceFormatted: string;
}

export interface DomainResultV1<T> {
  readonly schemaVersion: 'DomainResult/v1';
  readonly domain: 'labor-contract';
  readonly pinnedSnapshotId: string;
  readonly disclaimer: string;
  readonly data: T;
  readonly warnings: readonly string[];
}

function parseCents(raw: string): bigint {
  const clean = raw.trim().replace(/[,_\s¥$]/g, '');
  if (!/^\d+(\.\d+)?$/.test(clean)) throw new Error(`Invalid wage: ${raw}`);
  const [w, f = ''] = clean.split('.');
  return BigInt(w ?? '0') * 100n + BigInt(f.padEnd(2, '0').slice(0, 2));
}

function formatCents(v: bigint): string {
  return `${(v / 100n).toString()}.${(v % 100n).toString().padStart(2, '0')}`;
}

export function auditLaborContractV2(
  input: LaborContractReviewInput,
  snapshot: LaborRuleSnapshot,
  asOfDate: string,
): DomainResultV1<LaborCheckOutcome> {
  const warnings: string[] = [];
  if (asOfDate < snapshot.effectiveFrom || asOfDate > snapshot.effectiveTo) {
    warnings.push(`Labor rule snapshot ${snapshot.snapshotId} is outside effective dates.`);
  }
  const maxAllowedProbationMonths =
    input.contractTermMonths < 12
      ? snapshot.maxProbationMonthsByTerm.short
      : input.contractTermMonths < 36
        ? snapshot.maxProbationMonthsByTerm.medium
        : snapshot.maxProbationMonthsByTerm.long;
  const probationCompliant = input.probationMonths <= maxAllowedProbationMonths;
  const salary = parseCents(input.monthlySalaryText);
  const wageCap = parseCents(snapshot.localAvgMonthlyWageCapText);
  const baseWage = salary > wageCap ? wageCap : salary;
  const cappedYears = salary > wageCap ? Math.min(input.tenureYears, 12) : input.tenureYears;
  const severance = baseWage * BigInt(Math.round(cappedYears * 2)) / 2n;

  return {
    schemaVersion: 'DomainResult/v1',
    domain: 'labor-contract',
    pinnedSnapshotId: snapshot.snapshotId,
    disclaimer: 'HR compliance pre-check only; not formal legal advice. Verify local labor regulations.',
    data: {
      probationCompliant,
      maxAllowedProbationMonths,
      estimatedSeveranceFormatted: formatCents(severance),
    },
    warnings,
  };
}
