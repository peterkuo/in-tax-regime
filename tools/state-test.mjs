// Self-contained state, invariant, metamorphic & reviewDue verification for in-tax-regime.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const calc = require('../calc.js');

// 1. LAW_META completeness & reviewDue transitions (keeps calculator open!)
assert.equal(calc.LAW_META.region, 'IN');
assert.equal(calc.LAW_META.currency, 'INR');
assert.equal(calc.LAW_META.effectiveFrom, '2025-04-01');
assert.equal(calc.LAW_META.reviewDue, '2027-04-01');
assert.ok(calc.LAW_META.authority && calc.LAW_META.officialUrl.startsWith('https://'));
assert.equal(calc.checkReviewDue(new Date('2026-12-31T12:00:00Z')).due, false);
assert.equal(calc.checkReviewDue(new Date('2027-04-01T12:00:00Z')).due, false);
assert.equal(calc.checkReviewDue(new Date('2027-04-02T12:00:00Z')).due, true);

// 2. Conservation & marginal-relief invariants across representative + boundary inputs
const samples = [
  { grossIncome: 0, salaried: true, ageGroup: 'under60', ded80C: 0, ded80D: 0, dedHRA: 0, ded24b: 0 },
  { grossIncome: 550000, salaried: true, ageGroup: 'under60', ded80C: 0, ded80D: 0, dedHRA: 0, ded24b: 0 },
  { grossIncome: 1275000, salaried: true, ageGroup: 'under60', ded80C: 150000, ded80D: 25000, dedHRA: 0, ded24b: 0 },
  { grossIncome: 1275001, salaried: true, ageGroup: 'under60', ded80C: 0, ded80D: 0, dedHRA: 0, ded24b: 0 },
  { grossIncome: 1285000, salaried: true, ageGroup: 'under60', ded80C: 0, ded80D: 0, dedHRA: 0, ded24b: 0 },
  { grossIncome: 1500000, salaried: true, ageGroup: 'under60', ded80C: 150000, ded80D: 25000, dedHRA: 120000, ded24b: 0 },
  { grossIncome: 5075005, salaried: true, ageGroup: 'under60', ded80C: 0, ded80D: 0, dedHRA: 0, ded24b: 0 },
  { grossIncome: 10075005, salaried: true, ageGroup: 'under60', ded80C: 0, ded80D: 0, dedHRA: 0, ded24b: 0 },
  { grossIncome: 20075005, salaried: true, ageGroup: '60to79', ded80C: 150000, ded80D: 50000, dedHRA: 0, ded24b: 200000 },
  { grossIncome: 50050005, salaried: true, ageGroup: '80plus', ded80C: 0, ded80D: 0, dedHRA: 0, ded24b: 0 },
  { grossIncome: 60000000, salaried: false, ageGroup: 'under60', ded80C: 150000, ded80D: 100000, dedHRA: 500000, ded24b: 200000 }
];

for (const cfg of samples) {
  const res = calc.compareRegimes(cfg);
  for (const r of [res.newRegime, res.oldRegime]) {
    assert.equal(r.taxableIncome, Math.max(0, r.grossIncome - r.totalDeductions));
    assert.equal(r.totalTax, r.taxAfterRebate + r.surcharge + r.cess);
    assert.equal(r.netIncome, Math.max(0, r.grossIncome - r.totalTax));
    assert.equal(r.totalTax + r.netIncome, r.grossIncome);
    if (r.regime === 'new' && r.taxableIncome > 1200000) {
      assert.ok(r.taxAfterRebate <= r.taxableIncome - 1200000, 'Sec 87A marginal relief exceeded');
    }
    if (r.regime === 'new' && r.taxableIncome > 5000000 && r.taxableIncome <= 10000000) {
      assert.ok(r.taxAfterRebate + r.surcharge <= 1080000 + (r.taxableIncome - 5000000), '50L surcharge MR exceeded');
    }
    if (r.regime === 'new' && r.taxableIncome > 10000000 && r.taxableIncome <= 20000000) {
      assert.ok(r.taxAfterRebate + r.surcharge <= 2838000 + (r.taxableIncome - 10000000), '1Cr surcharge MR exceeded');
    }
  }
  assert.equal(res.savings, Math.abs(res.oldRegime.totalTax - res.newRegime.totalTax));
  assert.equal(
    res.winner,
    res.oldRegime.totalTax > res.newRegime.totalTax ? 'new' : res.oldRegime.totalTax < res.newRegime.totalTax ? 'old' : 'tie'
  );
  if (res.breakevenExtra !== null && res.breakevenExtra > 0) {
    const atBk = calc.evaluateOldRegime(cfg, res.breakevenExtra).totalTax;
    const belowBk = calc.evaluateOldRegime(cfg, res.breakevenExtra - 1).totalTax;
    assert.ok(atBk <= res.newRegime.totalTax, 'Breakeven deduction must match or beat New tax');
    assert.ok(belowBk > res.newRegime.totalTax, 'Breakeven - 1 must exceed New tax');
  }
}

// 3. Metamorphic: increasing deductions under Old Regime never increases Old tax;
// adding zero deduction never changes totals; switching age bracket from under60 -> 80plus never increases Old tax
const base = { grossIncome: 1800000, salaried: true, ageGroup: 'under60', ded80C: 100000, ded80D: 25000, dedHRA: 50000, ded24b: 0 };
assert.ok(calc.evaluateOldRegime({ ...base, ded80C: 150000 }).totalTax <= calc.evaluateOldRegime(base).totalTax);
assert.equal(calc.evaluateNewRegime({ ...base, ded80C: 150000 }).totalTax, calc.evaluateNewRegime(base).totalTax);
assert.ok(calc.evaluateOldRegime({ ...base, ageGroup: '80plus' }).totalTax <= calc.evaluateOldRegime({ ...base, ageGroup: '60to79' }).totalTax);
assert.ok(calc.evaluateOldRegime({ ...base, ageGroup: '60to79' }).totalTax <= calc.evaluateOldRegime(base).totalTax);

// 4. Lossless v1 schema persistence & normalization (handles corrupt, missing, out-of-range fields cleanly)
const normCorrupt = calc.normalizeConfig({ grossIncome: -500, ded80C: 999999, ded80D: 'NaN', dedHRA: 5000000, ded24b: 900000, ageGroup: 'invalid', salaried: 'yes' });
assert.deepEqual(normCorrupt, {
  schemaVersion: 1,
  grossIncome: 0,
  salaried: true,
  ageGroup: 'under60',
  ded80C: 150000,
  ded80D: 25000,
  dedHRA: 0,
  ded24b: 200000
});

console.log('PASS state-test: LAW_META/reviewDue, marginal relief conservation, breakeven exactness, metamorphic & normalization ok');
