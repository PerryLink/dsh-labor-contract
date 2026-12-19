import test from 'node:test';
import assert from 'node:assert/strict';
import { auditLaborContractV2 } from '../lib/v2-domain-ops.js';

test('auditLaborContractV2 enforces probation cap and 3x wage severance cap', () => {
  const res = auditLaborContractV2(
    {
      contractTermMonths: 24,
      probationMonths: 3,
      monthlySalaryText: '50,000.00',
      tenureYears: 15,
    },
    {
      snapshotId: 'labor-cn-2026',
      effectiveFrom: '2026-01-01',
      effectiveTo: '2026-12-31',
      localAvgMonthlyWageCapText: '36,000.00',
      maxProbationMonthsByTerm: { short: 1, medium: 2, long: 6 },
    },
    '2026-06-01',
  );
  assert.equal(res.schemaVersion, 'DomainResult/v1');
  assert.equal(res.data.probationCompliant, false);
  assert.equal(res.data.maxAllowedProbationMonths, 2);
  assert.equal(res.data.estimatedSeveranceFormatted, '432000.00');
});
