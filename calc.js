'use strict';

// India FY 2025-26 / 2026-27 Income Tax Engine Adapter (Single-Engine: calculator-kit).
// Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
(function (root) {
  const CK = (typeof module !== 'undefined' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module !== 'undefined' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('in-tax-regime: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);
  const P = DESC.params.inFy202526;

  const NEW_STD_DEDUCTION = Number(P.newStdDed);
  const OLD_STD_DEDUCTION = Number(P.oldStdDed);
  const CAP_80C = Number(P.cap80C);
  const CAP_80D = Number(P.cap80D);
  const CAP_24B = Number(P.cap24b);
  const NEW_87A_LIMIT = Number(P.new87ALimit);
  const OLD_87A_LIMIT = Number(P.old87ALimit);
  const MAX_GROSS = Number(P.maxGrossInr);
  const DEFAULT_EVAL_DATE = '2026-06-01';

  const LAW_META = Object.freeze({
    ruleSetId: DESC.ruleSets[0].id,
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    checkedAt: DESC.LAW_META.checkedAt,
    currency: DESC.format.currency,
    timeZone: DESC.LAW_META.timeZone
  });

  function slabsToTuples(tiers) {
    let low = 0;
    return Object.freeze(tiers.map(t => {
      const high = t.upTo === null ? Infinity : Number(t.upTo);
      const tuple = [low, high, Number(t.rateNum) / 100];
      low = high;
      return tuple;
    }));
  }

  const NEW_SLABS = slabsToTuples(P.newSlabs);
  const OLD_SLABS = Object.freeze({
    under60: slabsToTuples(P.oldSlabsUnder60),
    '60to79': slabsToTuples(P.oldSlabs60to79),
    '80plus': slabsToTuples(P.oldSlabs80plus)
  });

  function clampNum(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
  }

  function normalizeConfig(input) {
    const raw = input && typeof input === 'object' ? input : {};
    const grossIncome = clampNum(raw.grossIncome, 0, MAX_GROSS, 1500000);
    const salaried = raw.salaried !== false;
    const ageGroup = raw.ageGroup === '60to79' || raw.ageGroup === '80plus' ? raw.ageGroup : 'under60';
    const ded80C = clampNum(raw.ded80C, 0, CAP_80C, 150000);
    const ded80D = clampNum(raw.ded80D, 0, CAP_80D, 25000);
    const dedHRA = clampNum(raw.dedHRA, 0, grossIncome, 120000);
    const ded24b = clampNum(raw.ded24b, 0, CAP_24B, 0);
    return {
      schemaVersion: 1,
      grossIncome,
      salaried,
      ageGroup,
      ded80C,
      ded80D,
      dedHRA,
      ded24b
    };
  }

  function toNum(v) {
    return typeof v === 'bigint' ? CK.toSafeIntegerOrThrow(v) : Number(v);
  }

  function mapSlabRows(breakdown) {
    if (!Array.isArray(breakdown)) return [];
    return breakdown.map(row => {
      const rate = Number(row.rateNum) / 100;
      const taxableSlice = toNum(row.taxable);
      return {
        low: toNum(row.from),
        high: row.upTo === null ? Infinity : toNum(row.upTo),
        rate,
        taxableSlice,
        tax: taxableSlice * rate
      };
    });
  }

  function evaluateWithEngine(cfg, overrideOldExtra, evalDate) {
    const hasOverride = typeof overrideOldExtra === 'number' && Number.isFinite(overrideOldExtra);
    const stdOld = cfg.salaried ? Math.min(OLD_STD_DEDUCTION, cfg.grossIncome) : 0;
    const maxExtra = Math.max(0, cfg.grossIncome - stdOld);
    const kitInput = {
      grossIncome: String(cfg.grossIncome),
      salaried: cfg.salaried,
      ageGroup: cfg.ageGroup,
      ded80C: hasOverride ? '0' : String(cfg.ded80C),
      ded80D: hasOverride ? '0' : String(cfg.ded80D),
      dedHRA: hasOverride ? String(Math.min(maxExtra, Math.max(0, Math.round(overrideOldExtra)))) : String(cfg.dedHRA),
      ded24b: hasOverride ? '0' : String(cfg.ded24b)
    };
    const res = engine.evaluate(kitInput, {
      evaluationDate: evalDate || DEFAULT_EVAL_DATE
    });
    if (!res || !res.actionsAllowed || !res.snapshot) {
      throw new Error(`in-tax-regime engine evaluation failed: ${res?.reason || 'unknown'}`);
    }
    return res.snapshot;
  }

  function projectNew(cfg, out) {
    const totalTax = toNum(out.newTotalTax);
    const netIncome = toNum(out.newNetIncome);
    const stdDeduction = toNum(out.newStdDed);
    return {
      regime: 'new',
      grossIncome: cfg.grossIncome,
      stdDeduction,
      extraDeductions: 0,
      totalDeductions: stdDeduction,
      taxableIncome: toNum(out.newTaxable),
      slabRows: mapSlabRows(out.newSlabBreakdown),
      slabTax: toNum(out.newSlabTax),
      rebate87A: toNum(out.newRebate87A),
      marginalRelief: toNum(out.newMarginalRelief),
      taxAfterRebate: toNum(out.newTaxAfterRebate),
      surcharge: toNum(out.newSurcharge),
      cess: toNum(out.newCess),
      totalTax,
      netIncome,
      monthlyNet: netIncome / 12,
      effectiveRate: cfg.grossIncome > 0 ? (totalTax / cfg.grossIncome) * 100 : 0
    };
  }

  function projectOld(cfg, out) {
    const totalTax = toNum(out.oldTotalTax);
    const netIncome = toNum(out.oldNetIncome);
    return {
      regime: 'old',
      grossIncome: cfg.grossIncome,
      stdDeduction: toNum(out.oldStdDed),
      extraDeductions: toNum(out.oldExtraDed),
      totalDeductions: toNum(out.oldTotalDed),
      taxableIncome: toNum(out.oldTaxable),
      slabRows: mapSlabRows(out.oldSlabBreakdown),
      slabTax: toNum(out.oldSlabTax),
      rebate87A: toNum(out.oldRebate87A),
      marginalRelief: 0,
      taxAfterRebate: toNum(out.oldTaxAfterRebate),
      surcharge: toNum(out.oldSurcharge),
      cess: toNum(out.oldCess),
      totalTax,
      netIncome,
      monthlyNet: netIncome / 12,
      effectiveRate: cfg.grossIncome > 0 ? (totalTax / cfg.grossIncome) * 100 : 0
    };
  }

  function evaluateNewRegime(config) {
    const cfg = normalizeConfig(config);
    return projectNew(cfg, evaluateWithEngine(cfg).outputs);
  }

  function evaluateOldRegime(config, overrideExtraDeduction) {
    const cfg = normalizeConfig(config);
    return projectOld(cfg, evaluateWithEngine(cfg, overrideExtraDeduction).outputs);
  }

  function computeBreakevenDeduction(config, newTax) {
    const cfg = normalizeConfig(config);
    const stdOld = cfg.salaried ? Math.min(OLD_STD_DEDUCTION, cfg.grossIncome) : 0;
    const maxExtra = Math.max(0, cfg.grossIncome - stdOld);
    const zeroDedOld = evaluateOldRegime(cfg, 0).totalTax;
    if (zeroDedOld <= newTax) return 0;

    const fullDedOld = evaluateOldRegime(cfg, maxExtra).totalTax;
    if (fullDedOld > newTax) return null;

    let lo = 0;
    let hi = maxExtra;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (evaluateOldRegime(cfg, mid).totalTax <= newTax) {
        hi = mid;
      } else {
        lo = mid + 1;
      }
    }
    return lo;
  }

  function buildComparisonCurve(config) {
    const cfg = normalizeConfig(config);
    const minG = 400000;
    const maxG = Math.max(3600000, Math.min(10000000, Math.ceil(cfg.grossIncome / 400000) * 400000 + 400000));
    const steps = 40;
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const g = Math.round(minG + ((maxG - minG) * i) / steps);
      const subCfg = { ...cfg, grossIncome: g, dedHRA: Math.min(cfg.dedHRA, g) };
      const out = evaluateWithEngine(subCfg).outputs;
      points.push({ gross: g, newTax: toNum(out.newTotalTax), oldTax: toNum(out.oldTotalTax) });
    }
    return { minG, maxG, points };
  }

  function compareRegimes(input) {
    const cfg = normalizeConfig(input);
    const snap = evaluateWithEngine(cfg);
    const newRegime = projectNew(cfg, snap.outputs);
    const oldRegime = projectOld(cfg, snap.outputs);
    const diff = toNum(snap.outputs.taxDiff);
    const cmp = snap.outputs.regimeCompare;
    const winner = cmp.winnerIds.length > 1 ? 'tie' : cmp.winnerIds[0];
    const savings = Math.abs(diff);
    const monthlySavings = savings / 12;
    const breakevenExtra = computeBreakevenDeduction(cfg, newRegime.totalTax);
    const currentExtra = cfg.ded80C + cfg.ded80D + cfg.dedHRA + cfg.ded24b;
    const curve = buildComparisonCurve(cfg);

    return {
      config: cfg,
      newRegime,
      oldRegime,
      winner,
      savings,
      monthlySavings,
      breakevenExtra,
      currentExtra,
      deductionGap: breakevenExtra === null ? null : breakevenExtra - currentExtra,
      curve,
      ruleSetId: snap.ruleSetId
    };
  }

  function checkReviewDue(now = new Date()) {
    return CK.checkLawReviewDue(LAW_META, now);
  }

  const api = {
    LAW_META,
    DEFAULT_EVAL_DATE,
    NEW_STD_DEDUCTION,
    OLD_STD_DEDUCTION,
    CAP_80C,
    CAP_80D,
    CAP_24B,
    NEW_87A_LIMIT,
    OLD_87A_LIMIT,
    NEW_SLABS,
    OLD_SLABS,
    normalizeConfig,
    evaluateNewRegime,
    evaluateOldRegime,
    computeBreakevenDeduction,
    compareRegimes,
    checkReviewDue
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.TaxCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
