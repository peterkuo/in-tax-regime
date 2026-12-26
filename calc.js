'use strict';

// India FY 2025-26 (AY 2026-27) Income Tax Calculation Engine (Union Budget 2025 / Sec 115BAC)
(function (root) {
  const NEW_STD_DEDUCTION = 75000;
  const OLD_STD_DEDUCTION = 50000;
  const CAP_80C = 150000;
  const CAP_80D = 100000;
  const CAP_24B = 200000;
  const CESS_RATE = 0.04;
  const NEW_87A_LIMIT = 1200000;
  const OLD_87A_LIMIT = 500000;
  const OLD_87A_MAX_REBATE = 12500;
  const MAX_GROSS = 100000000;

  const NEW_SLABS = Object.freeze([
    [0, 400000, 0],
    [400000, 800000, 0.05],
    [800000, 1200000, 0.10],
    [1200000, 1600000, 0.15],
    [1600000, 2000000, 0.20],
    [2000000, 2400000, 0.25],
    [2400000, Infinity, 0.30]
  ]);

  const OLD_SLABS = Object.freeze({
    under60: Object.freeze([
      [0, 250000, 0],
      [250000, 500000, 0.05],
      [500000, 1000000, 0.20],
      [1000000, Infinity, 0.30]
    ]),
    '60to79': Object.freeze([
      [0, 300000, 0],
      [300000, 500000, 0.05],
      [500000, 1000000, 0.20],
      [1000000, Infinity, 0.30]
    ]),
    '80plus': Object.freeze([
      [0, 500000, 0],
      [500000, 1000000, 0.20],
      [1000000, Infinity, 0.30]
    ])
  });

  const NEW_SURCHARGE = Object.freeze([
    [5000000, 0.10],
    [10000000, 0.15],
    [20000000, 0.25]
  ]);

  const OLD_SURCHARGE = Object.freeze([
    [5000000, 0.10],
    [10000000, 0.15],
    [20000000, 0.25],
    [50000000, 0.37]
  ]);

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

  function computeSlabDetails(taxableIncome, slabs) {
    let total = 0;
    const rows = [];
    for (const [low, high, rate] of slabs) {
      const span = high === Infinity ? Math.max(0, taxableIncome - low) : Math.max(0, Math.min(taxableIncome, high) - low);
      const tax = span * rate;
      total += tax;
      rows.push({ low, high, rate, taxableSlice: span, tax });
    }
    return { slabTax: total, slabRows: rows };
  }

  function computeSurchargeAt(taxableIncome, taxAfterRebate, slabs, surchargeBrackets) {
    let activeIdx = -1;
    for (let i = 0; i < surchargeBrackets.length; i++) {
      if (taxableIncome > surchargeBrackets[i][0]) activeIdx = i;
    }
    if (activeIdx === -1 || taxAfterRebate <= 0) return 0;

    const [threshold, rate] = surchargeBrackets[activeIdx];
    const rawSurcharge = taxAfterRebate * rate;
    const rawTotal = taxAfterRebate + rawSurcharge;

    // Marginal relief: total tax + surcharge cannot exceed total at threshold + excess income.
    const { slabTax: thresholdSlabTax } = computeSlabDetails(threshold, slabs);
    const prevRate = activeIdx > 0 ? surchargeBrackets[activeIdx - 1][1] : 0;
    const thresholdTotal = thresholdSlabTax * (1 + prevRate);
    const cappedTotal = Math.min(rawTotal, thresholdTotal + (taxableIncome - threshold));
    return Math.max(0, cappedTotal - taxAfterRebate);
  }

  function evaluateNewRegime(config) {
    const cfg = normalizeConfig(config);
    const stdDeduction = cfg.salaried ? Math.min(NEW_STD_DEDUCTION, cfg.grossIncome) : 0;
    const totalDeductions = stdDeduction;
    const taxableIncome = Math.max(0, cfg.grossIncome - totalDeductions);
    const { slabTax: rawSlabTax, slabRows } = computeSlabDetails(taxableIncome, NEW_SLABS);

    let rawRebate = 0;
    let rawMarginalRelief = 0;
    if (taxableIncome <= NEW_87A_LIMIT) {
      rawRebate = rawSlabTax;
    } else {
      const excess = taxableIncome - NEW_87A_LIMIT;
      if (rawSlabTax > excess) {
        rawMarginalRelief = rawSlabTax - excess;
      }
    }

    const rawTaxAfterRebate = Math.max(0, rawSlabTax - rawRebate - rawMarginalRelief);
    const rawSurcharge = computeSurchargeAt(taxableIncome, rawTaxAfterRebate, NEW_SLABS, NEW_SURCHARGE);

    const slabTax = Math.round(rawSlabTax);
    const rebate87A = Math.round(rawRebate);
    const marginalRelief = Math.round(rawMarginalRelief);
    const taxAfterRebate = Math.max(0, slabTax - rebate87A - marginalRelief);
    const surcharge = Math.round(rawSurcharge);
    const cess = Math.round((taxAfterRebate + surcharge) * CESS_RATE);
    const totalTax = taxAfterRebate + surcharge + cess;
    const netIncome = Math.max(0, cfg.grossIncome - totalTax);
    const effectiveRate = cfg.grossIncome > 0 ? (totalTax / cfg.grossIncome) * 100 : 0;

    return {
      regime: 'new',
      grossIncome: cfg.grossIncome,
      stdDeduction,
      extraDeductions: 0,
      totalDeductions,
      taxableIncome,
      slabRows,
      slabTax,
      rebate87A,
      marginalRelief,
      taxAfterRebate,
      surcharge,
      cess,
      totalTax,
      netIncome,
      monthlyNet: netIncome / 12,
      effectiveRate
    };
  }

  function evaluateOldRegime(config, overrideExtraDeduction) {
    const cfg = normalizeConfig(config);
    const slabs = OLD_SLABS[cfg.ageGroup];
    const stdDeduction = cfg.salaried ? Math.min(OLD_STD_DEDUCTION, cfg.grossIncome) : 0;
    const maxExtra = Math.max(0, cfg.grossIncome - stdDeduction);
    const rawExtra = typeof overrideExtraDeduction === 'number'
      ? Math.max(0, overrideExtraDeduction)
      : cfg.ded80C + cfg.ded80D + cfg.dedHRA + cfg.ded24b;
    const extraDeductions = Math.min(maxExtra, Math.round(rawExtra));
    const totalDeductions = stdDeduction + extraDeductions;
    const taxableIncome = Math.max(0, cfg.grossIncome - totalDeductions);
    const { slabTax: rawSlabTax, slabRows } = computeSlabDetails(taxableIncome, slabs);

    const rawRebate = taxableIncome <= OLD_87A_LIMIT ? Math.min(rawSlabTax, OLD_87A_MAX_REBATE) : 0;
    const rawTaxAfterRebate = Math.max(0, rawSlabTax - rawRebate);
    const rawSurcharge = computeSurchargeAt(taxableIncome, rawTaxAfterRebate, slabs, OLD_SURCHARGE);

    const slabTax = Math.round(rawSlabTax);
    const rebate87A = Math.round(rawRebate);
    const taxAfterRebate = Math.max(0, slabTax - rebate87A);
    const surcharge = Math.round(rawSurcharge);
    const cess = Math.round((taxAfterRebate + surcharge) * CESS_RATE);
    const totalTax = taxAfterRebate + surcharge + cess;
    const netIncome = Math.max(0, cfg.grossIncome - totalTax);
    const effectiveRate = cfg.grossIncome > 0 ? (totalTax / cfg.grossIncome) * 100 : 0;

    return {
      regime: 'old',
      grossIncome: cfg.grossIncome,
      stdDeduction,
      extraDeductions,
      totalDeductions,
      taxableIncome,
      slabRows,
      slabTax,
      rebate87A,
      marginalRelief: 0,
      taxAfterRebate,
      surcharge,
      cess,
      totalTax,
      netIncome,
      monthlyNet: netIncome / 12,
      effectiveRate
    };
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
      const mid = (lo + hi) >> 1;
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
      const nRes = evaluateNewRegime(subCfg);
      const oRes = evaluateOldRegime(subCfg);
      points.push({ gross: g, newTax: nRes.totalTax, oldTax: oRes.totalTax });
    }
    return { minG, maxG, points };
  }

  function compareRegimes(input) {
    const cfg = normalizeConfig(input);
    const newRegime = evaluateNewRegime(cfg);
    const oldRegime = evaluateOldRegime(cfg);
    const diff = oldRegime.totalTax - newRegime.totalTax;
    const winner = diff > 0 ? 'new' : diff < 0 ? 'old' : 'tie';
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
      curve
    };
  }

  const api = {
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
    compareRegimes
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.TaxCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
