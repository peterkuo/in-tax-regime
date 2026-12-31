'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "in-tax-regime",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IN",
    "jurisdiction": "IN-National",
    "taxYear": "FY 2025-26 / FY 2026-27",
    "effectiveFrom": "2025-04-01",
    "effectiveTo": "2027-03-31",
    "reviewDue": "2027-04-01",
    "authority": "Income Tax Department of India (CBDT) — Finance Act 2025",
    "officialUrl": "https://www.incometaxindia.gov.in/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Kolkata",
    "sources": [
      "Income Tax Department of India (incometaxindia.gov.in) — Old vs New Tax Regime (FY 2025-26 / AY 2026-27 & FY 2026-27)",
      "Ministry of Finance India — Finance Act 2025, Section 115BAC Revised New Regime Slabs, ₹75k Standard Deduction & ₹12 Lakh Section 87A Rebate"
    ],
    "exclusions": [
      "Excludes special-rate income (capital gains STCG/LTCG, crypto/VDA 30%), employer NPS u/s 80CCD(2), and state Professional Tax"
    ],
    "assumptions": [
      "Resident individual general salary or business income in whole INR, rounded HALF_UP per step (slab tax, rebate/marginal relief, surcharge, 4% cess)"
    ]
  },
  "ruleSets": [
    {
      "id": "in-fy2025-26-27",
      "from": "2025-04-01",
      "toExclusive": "2027-04-01",
      "paramsRef": "inFy202526"
    }
  ],
  "format": {
    "currency": "INR",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "grossIncome",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "1500000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "salaried",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "ageGroup",
      "type": "enum",
      "options": [
        "under60",
        "60to79",
        "80plus"
      ],
      "default": "under60",
      "privacy": "public",
      "required": true
    },
    {
      "id": "ded80C",
      "type": "money",
      "min": "0",
      "max": "150000",
      "default": "150000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "ded80D",
      "type": "money",
      "min": "0",
      "max": "100000",
      "default": "25000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "dedHRA",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "120000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "ded24b",
      "type": "money",
      "min": "0",
      "max": "200000",
      "default": "0",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "salaried-15l-default",
      "kind": "synthetic",
      "values": {
        "grossIncome": "1500000",
        "salaried": true,
        "ageGroup": "under60",
        "ded80C": "150000",
        "ded80D": "25000",
        "dedHRA": "120000",
        "ded24b": "0"
      }
    },
    {
      "id": "salaried-1275k-zero-tax",
      "kind": "synthetic",
      "values": {
        "grossIncome": "1275000",
        "salaried": true,
        "ageGroup": "under60",
        "ded80C": "150000",
        "ded80D": "25000",
        "dedHRA": "0",
        "ded24b": "0"
      }
    },
    {
      "id": "salaried-20l-old-wins",
      "kind": "synthetic",
      "values": {
        "grossIncome": "2000000",
        "salaried": true,
        "ageGroup": "under60",
        "ded80C": "150000",
        "ded80D": "50000",
        "dedHRA": "400000",
        "ded24b": "200000"
      }
    }
  ],
  "params": {
    "inFy202526": {
      "maxGrossInr": "100000000",
      "cap80C": "150000",
      "cap80D": "100000",
      "cap24b": "200000",
      "newStdDed": "75000",
      "oldStdDed": "50000",
      "new87ALimit": "1200000",
      "old87ALimit": "500000",
      "old87AMaxRebate": "12500",
      "cessRatePct": "4",
      "newSlabs": [
        {
          "upTo": "400000",
          "rateNum": "0"
        },
        {
          "upTo": "800000",
          "rateNum": "5"
        },
        {
          "upTo": "1200000",
          "rateNum": "10"
        },
        {
          "upTo": "1600000",
          "rateNum": "15"
        },
        {
          "upTo": "2000000",
          "rateNum": "20"
        },
        {
          "upTo": "2400000",
          "rateNum": "25"
        },
        {
          "upTo": null,
          "rateNum": "30"
        }
      ],
      "oldSlabsUnder60": [
        {
          "upTo": "250000",
          "rateNum": "0"
        },
        {
          "upTo": "500000",
          "rateNum": "5"
        },
        {
          "upTo": "1000000",
          "rateNum": "20"
        },
        {
          "upTo": null,
          "rateNum": "30"
        }
      ],
      "oldSlabs60to79": [
        {
          "upTo": "300000",
          "rateNum": "0"
        },
        {
          "upTo": "500000",
          "rateNum": "5"
        },
        {
          "upTo": "1000000",
          "rateNum": "20"
        },
        {
          "upTo": null,
          "rateNum": "30"
        }
      ],
      "oldSlabs80plus": [
        {
          "upTo": "500000",
          "rateNum": "0"
        },
        {
          "upTo": "1000000",
          "rateNum": "20"
        },
        {
          "upTo": null,
          "rateNum": "30"
        }
      ],
      "sur50L": "5000000",
      "sur1Cr": "10000000",
      "sur2Cr": "20000000",
      "sur5Cr": "50000000",
      "newSlabAt50L": "1080000",
      "newSlabAt1Cr": "2580000",
      "newSlabAt2Cr": "5580000",
      "oldSlabAt50LUnder60": "1312500",
      "oldSlabAt50L60to79": "1310000",
      "oldSlabAt50L80plus": "1300000",
      "oldExtraTaxAt1Cr": "1500000",
      "oldExtraTaxAt2Cr": "4500000",
      "oldExtraTaxAt5Cr": "13500000"
    }
  },
  "nodes": [
    {
      "id": "checkedGross",
      "op": "round.clamp",
      "args": [
        "$in.grossIncome"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxGrossInr"
    },
    {
      "id": "checked80C",
      "op": "round.clamp",
      "args": [
        "$in.ded80C"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.cap80C"
    },
    {
      "id": "checked80D",
      "op": "round.clamp",
      "args": [
        "$in.ded80D"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.cap80D"
    },
    {
      "id": "checkedHRA",
      "op": "round.clamp",
      "args": [
        "$in.dedHRA"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxGrossInr",
      "clampMax": "$n.checkedGross"
    },
    {
      "id": "checked24b",
      "op": "round.clamp",
      "args": [
        "$in.ded24b"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.cap24b"
    },
    {
      "id": "newStdCap",
      "op": "math.min",
      "args": [
        "$p.newStdDed",
        "$n.checkedGross"
      ]
    },
    {
      "id": "newStdDed",
      "op": "logic.if",
      "args": [
        "$in.salaried",
        "$n.newStdCap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "newRawTaxable",
      "op": "math.sub",
      "args": [
        "$n.checkedGross",
        "$n.newStdDed"
      ]
    },
    {
      "id": "newTaxable",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.newRawTaxable"
      ]
    },
    {
      "id": "newSlab",
      "op": "tier.progressive",
      "args": [
        "$n.newTaxable",
        "$p.newSlabs"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "newIn87A",
      "op": "logic.lte",
      "args": [
        "$n.newTaxable",
        "$p.new87ALimit"
      ]
    },
    {
      "id": "newRebate87A",
      "op": "logic.if",
      "args": [
        "$n.newIn87A",
        "$n.newSlab",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "newRawExcess87A",
      "op": "math.sub",
      "args": [
        "$n.newTaxable",
        "$p.new87ALimit"
      ]
    },
    {
      "id": "newExcess87A",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.newRawExcess87A"
      ]
    },
    {
      "id": "newRawMrDiff",
      "op": "math.sub",
      "args": [
        "$n.newSlab",
        "$n.newExcess87A"
      ]
    },
    {
      "id": "newMrClamped",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.newRawMrDiff"
      ]
    },
    {
      "id": "newMarginalRelief",
      "op": "logic.if",
      "args": [
        "$n.newIn87A",
        {
          "int": "0"
        },
        "$n.newMrClamped"
      ]
    },
    {
      "id": "newTotalRelief",
      "op": "math.add",
      "args": [
        "$n.newRebate87A",
        "$n.newMarginalRelief"
      ]
    },
    {
      "id": "newRawAfterRebate",
      "op": "math.sub",
      "args": [
        "$n.newSlab",
        "$n.newTotalRelief"
      ]
    },
    {
      "id": "newTaxAfterRebate",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.newRawAfterRebate"
      ]
    },
    {
      "id": "newGt50L",
      "op": "logic.gt",
      "args": [
        "$n.newTaxable",
        "$p.sur50L"
      ]
    },
    {
      "id": "newGt1Cr",
      "op": "logic.gt",
      "args": [
        "$n.newTaxable",
        "$p.sur1Cr"
      ]
    },
    {
      "id": "newGt2Cr",
      "op": "logic.gt",
      "args": [
        "$n.newTaxable",
        "$p.sur2Cr"
      ]
    },
    {
      "id": "newSurRate1",
      "op": "logic.if",
      "args": [
        "$n.newGt50L",
        {
          "int": "10"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "newSurRate2",
      "op": "logic.if",
      "args": [
        "$n.newGt1Cr",
        {
          "int": "15"
        },
        "$n.newSurRate1"
      ]
    },
    {
      "id": "newSurRatePct",
      "op": "logic.if",
      "args": [
        "$n.newGt2Cr",
        {
          "int": "25"
        },
        "$n.newSurRate2"
      ]
    },
    {
      "id": "newSurPrev1",
      "op": "logic.if",
      "args": [
        "$n.newGt1Cr",
        {
          "int": "10"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "newSurPrevPct",
      "op": "logic.if",
      "args": [
        "$n.newGt2Cr",
        {
          "int": "15"
        },
        "$n.newSurPrev1"
      ]
    },
    {
      "id": "newSurThresh1",
      "op": "logic.if",
      "args": [
        "$n.newGt1Cr",
        "$p.sur1Cr",
        "$p.sur50L"
      ]
    },
    {
      "id": "newSurThresh",
      "op": "logic.if",
      "args": [
        "$n.newGt2Cr",
        "$p.sur2Cr",
        "$n.newSurThresh1"
      ]
    },
    {
      "id": "newSurThreshTax1",
      "op": "logic.if",
      "args": [
        "$n.newGt1Cr",
        "$p.newSlabAt1Cr",
        "$p.newSlabAt50L"
      ]
    },
    {
      "id": "newSurThreshSlabTax",
      "op": "logic.if",
      "args": [
        "$n.newGt2Cr",
        "$p.newSlabAt2Cr",
        "$n.newSurThreshTax1"
      ]
    },
    {
      "id": "newSurThreshPrevAmt",
      "op": "math.mulDivRound",
      "args": [
        "$n.newSurThreshSlabTax",
        "$n.newSurPrevPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "newSurThreshTotal",
      "op": "math.add",
      "args": [
        "$n.newSurThreshSlabTax",
        "$n.newSurThreshPrevAmt"
      ]
    },
    {
      "id": "newSurExcess",
      "op": "math.sub",
      "args": [
        "$n.newTaxable",
        "$n.newSurThresh"
      ]
    },
    {
      "id": "newSurCapTotal",
      "op": "math.add",
      "args": [
        "$n.newSurThreshTotal",
        "$n.newSurExcess"
      ]
    },
    {
      "id": "newSurCapDiff",
      "op": "math.sub",
      "args": [
        "$n.newSurCapTotal",
        "$n.newTaxAfterRebate"
      ]
    },
    {
      "id": "newSurMax",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.newSurCapDiff"
      ]
    },
    {
      "id": "newSurRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.newTaxAfterRebate",
        "$n.newSurRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "newSurCapped",
      "op": "math.min",
      "args": [
        "$n.newSurRaw",
        "$n.newSurMax"
      ]
    },
    {
      "id": "newSurcharge",
      "op": "logic.if",
      "args": [
        "$n.newGt50L",
        "$n.newSurCapped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "newBasePlusSur",
      "op": "math.add",
      "args": [
        "$n.newTaxAfterRebate",
        "$n.newSurcharge"
      ]
    },
    {
      "id": "newCess",
      "op": "math.mulDivRound",
      "args": [
        "$n.newBasePlusSur",
        "$p.cessRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "newTotalTax",
      "op": "math.add",
      "args": [
        "$n.newBasePlusSur",
        "$n.newCess"
      ]
    },
    {
      "id": "newRawNet",
      "op": "math.sub",
      "args": [
        "$n.checkedGross",
        "$n.newTotalTax"
      ]
    },
    {
      "id": "newNetIncome",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.newRawNet"
      ]
    },
    {
      "id": "oldStdCap",
      "op": "math.min",
      "args": [
        "$p.oldStdDed",
        "$n.checkedGross"
      ]
    },
    {
      "id": "oldStdDed",
      "op": "logic.if",
      "args": [
        "$in.salaried",
        "$n.oldStdCap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "oldMaxExtraRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedGross",
        "$n.oldStdDed"
      ]
    },
    {
      "id": "oldMaxExtra",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oldMaxExtraRaw"
      ]
    },
    {
      "id": "oldExtraSumA",
      "op": "math.add",
      "args": [
        "$n.checked80C",
        "$n.checked80D"
      ]
    },
    {
      "id": "oldExtraSumB",
      "op": "math.add",
      "args": [
        "$n.checkedHRA",
        "$n.checked24b"
      ]
    },
    {
      "id": "oldExtraSum",
      "op": "math.add",
      "args": [
        "$n.oldExtraSumA",
        "$n.oldExtraSumB"
      ]
    },
    {
      "id": "oldExtraDed",
      "op": "math.min",
      "args": [
        "$n.oldExtraSum",
        "$n.oldMaxExtra"
      ]
    },
    {
      "id": "oldTotalDed",
      "op": "math.add",
      "args": [
        "$n.oldStdDed",
        "$n.oldExtraDed"
      ]
    },
    {
      "id": "oldRawTaxable",
      "op": "math.sub",
      "args": [
        "$n.checkedGross",
        "$n.oldTotalDed"
      ]
    },
    {
      "id": "oldTaxable",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oldRawTaxable"
      ]
    },
    {
      "id": "isAge60to79",
      "op": "logic.eq",
      "args": [
        "$in.ageGroup",
        {
          "literal": "60to79"
        }
      ]
    },
    {
      "id": "isAge80plus",
      "op": "logic.eq",
      "args": [
        "$in.ageGroup",
        {
          "literal": "80plus"
        }
      ]
    },
    {
      "id": "oldSlabU60",
      "op": "tier.progressive",
      "args": [
        "$n.oldTaxable",
        "$p.oldSlabsUnder60"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "oldSlab60",
      "op": "tier.progressive",
      "args": [
        "$n.oldTaxable",
        "$p.oldSlabs60to79"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "oldSlab80",
      "op": "tier.progressive",
      "args": [
        "$n.oldTaxable",
        "$p.oldSlabs80plus"
      ],
      "rateDenominator": 100,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "oldSlabStep1",
      "op": "logic.if",
      "args": [
        "$n.isAge60to79",
        "$n.oldSlab60",
        "$n.oldSlabU60"
      ]
    },
    {
      "id": "oldSlabTax",
      "op": "logic.if",
      "args": [
        "$n.isAge80plus",
        "$n.oldSlab80",
        "$n.oldSlabStep1"
      ]
    },
    {
      "id": "oldBreakdownStep1",
      "op": "logic.if",
      "args": [
        "$n.isAge60to79",
        "$n.oldSlab60.breakdown",
        "$n.oldSlabU60.breakdown"
      ]
    },
    {
      "id": "oldSlabBreakdown",
      "op": "logic.if",
      "args": [
        "$n.isAge80plus",
        "$n.oldSlab80.breakdown",
        "$n.oldBreakdownStep1"
      ]
    },
    {
      "id": "oldIn87A",
      "op": "logic.lte",
      "args": [
        "$n.oldTaxable",
        "$p.old87ALimit"
      ]
    },
    {
      "id": "oldRebateCap",
      "op": "math.min",
      "args": [
        "$n.oldSlabTax",
        "$p.old87AMaxRebate"
      ]
    },
    {
      "id": "oldRebate87A",
      "op": "logic.if",
      "args": [
        "$n.oldIn87A",
        "$n.oldRebateCap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "oldRawAfterRebate",
      "op": "math.sub",
      "args": [
        "$n.oldSlabTax",
        "$n.oldRebate87A"
      ]
    },
    {
      "id": "oldTaxAfterRebate",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oldRawAfterRebate"
      ]
    },
    {
      "id": "oldBase50LStep1",
      "op": "logic.if",
      "args": [
        "$n.isAge60to79",
        "$p.oldSlabAt50L60to79",
        "$p.oldSlabAt50LUnder60"
      ]
    },
    {
      "id": "oldBase50LTax",
      "op": "logic.if",
      "args": [
        "$n.isAge80plus",
        "$p.oldSlabAt50L80plus",
        "$n.oldBase50LStep1"
      ]
    },
    {
      "id": "oldGt50L",
      "op": "logic.gt",
      "args": [
        "$n.oldTaxable",
        "$p.sur50L"
      ]
    },
    {
      "id": "oldGt1Cr",
      "op": "logic.gt",
      "args": [
        "$n.oldTaxable",
        "$p.sur1Cr"
      ]
    },
    {
      "id": "oldGt2Cr",
      "op": "logic.gt",
      "args": [
        "$n.oldTaxable",
        "$p.sur2Cr"
      ]
    },
    {
      "id": "oldGt5Cr",
      "op": "logic.gt",
      "args": [
        "$n.oldTaxable",
        "$p.sur5Cr"
      ]
    },
    {
      "id": "oldSurRate1",
      "op": "logic.if",
      "args": [
        "$n.oldGt50L",
        {
          "int": "10"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "oldSurRate2",
      "op": "logic.if",
      "args": [
        "$n.oldGt1Cr",
        {
          "int": "15"
        },
        "$n.oldSurRate1"
      ]
    },
    {
      "id": "oldSurRate3",
      "op": "logic.if",
      "args": [
        "$n.oldGt2Cr",
        {
          "int": "25"
        },
        "$n.oldSurRate2"
      ]
    },
    {
      "id": "oldSurRatePct",
      "op": "logic.if",
      "args": [
        "$n.oldGt5Cr",
        {
          "int": "37"
        },
        "$n.oldSurRate3"
      ]
    },
    {
      "id": "oldSurPrev1",
      "op": "logic.if",
      "args": [
        "$n.oldGt1Cr",
        {
          "int": "10"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "oldSurPrev2",
      "op": "logic.if",
      "args": [
        "$n.oldGt2Cr",
        {
          "int": "15"
        },
        "$n.oldSurPrev1"
      ]
    },
    {
      "id": "oldSurPrevPct",
      "op": "logic.if",
      "args": [
        "$n.oldGt5Cr",
        {
          "int": "25"
        },
        "$n.oldSurPrev2"
      ]
    },
    {
      "id": "oldSurThresh1",
      "op": "logic.if",
      "args": [
        "$n.oldGt1Cr",
        "$p.sur1Cr",
        "$p.sur50L"
      ]
    },
    {
      "id": "oldSurThresh2",
      "op": "logic.if",
      "args": [
        "$n.oldGt2Cr",
        "$p.sur2Cr",
        "$n.oldSurThresh1"
      ]
    },
    {
      "id": "oldSurThresh",
      "op": "logic.if",
      "args": [
        "$n.oldGt5Cr",
        "$p.sur5Cr",
        "$n.oldSurThresh2"
      ]
    },
    {
      "id": "oldSurExtra1",
      "op": "logic.if",
      "args": [
        "$n.oldGt1Cr",
        "$p.oldExtraTaxAt1Cr",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "oldSurExtra2",
      "op": "logic.if",
      "args": [
        "$n.oldGt2Cr",
        "$p.oldExtraTaxAt2Cr",
        "$n.oldSurExtra1"
      ]
    },
    {
      "id": "oldSurExtra",
      "op": "logic.if",
      "args": [
        "$n.oldGt5Cr",
        "$p.oldExtraTaxAt5Cr",
        "$n.oldSurExtra2"
      ]
    },
    {
      "id": "oldSurThreshSlabTax",
      "op": "math.add",
      "args": [
        "$n.oldBase50LTax",
        "$n.oldSurExtra"
      ]
    },
    {
      "id": "oldSurThreshPrevAmt",
      "op": "math.mulDivRound",
      "args": [
        "$n.oldSurThreshSlabTax",
        "$n.oldSurPrevPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oldSurThreshTotal",
      "op": "math.add",
      "args": [
        "$n.oldSurThreshSlabTax",
        "$n.oldSurThreshPrevAmt"
      ]
    },
    {
      "id": "oldSurExcess",
      "op": "math.sub",
      "args": [
        "$n.oldTaxable",
        "$n.oldSurThresh"
      ]
    },
    {
      "id": "oldSurCapTotal",
      "op": "math.add",
      "args": [
        "$n.oldSurThreshTotal",
        "$n.oldSurExcess"
      ]
    },
    {
      "id": "oldSurCapDiff",
      "op": "math.sub",
      "args": [
        "$n.oldSurCapTotal",
        "$n.oldTaxAfterRebate"
      ]
    },
    {
      "id": "oldSurMax",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oldSurCapDiff"
      ]
    },
    {
      "id": "oldSurRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.oldTaxAfterRebate",
        "$n.oldSurRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oldSurCapped",
      "op": "math.min",
      "args": [
        "$n.oldSurRaw",
        "$n.oldSurMax"
      ]
    },
    {
      "id": "oldSurcharge",
      "op": "logic.if",
      "args": [
        "$n.oldGt50L",
        "$n.oldSurCapped",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "oldBasePlusSur",
      "op": "math.add",
      "args": [
        "$n.oldTaxAfterRebate",
        "$n.oldSurcharge"
      ]
    },
    {
      "id": "oldCess",
      "op": "math.mulDivRound",
      "args": [
        "$n.oldBasePlusSur",
        "$p.cessRatePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oldTotalTax",
      "op": "math.add",
      "args": [
        "$n.oldBasePlusSur",
        "$n.oldCess"
      ]
    },
    {
      "id": "oldRawNet",
      "op": "math.sub",
      "args": [
        "$n.checkedGross",
        "$n.oldTotalTax"
      ]
    },
    {
      "id": "oldNetIncome",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oldRawNet"
      ]
    },
    {
      "id": "regimeCompare",
      "op": "compare.cost",
      "planIds": [
        "new",
        "old"
      ],
      "args": [
        "$n.newTotalTax",
        "$n.oldTotalTax"
      ]
    },
    {
      "id": "taxDiff",
      "op": "math.sub",
      "args": [
        "$n.oldTotalTax",
        "$n.newTotalTax"
      ]
    }
  ],
  "outputs": [
    {
      "id": "checkedGross",
      "ref": "$n.checkedGross",
      "type": "money"
    },
    {
      "id": "checked80C",
      "ref": "$n.checked80C",
      "type": "money"
    },
    {
      "id": "checked80D",
      "ref": "$n.checked80D",
      "type": "money"
    },
    {
      "id": "checkedHRA",
      "ref": "$n.checkedHRA",
      "type": "money"
    },
    {
      "id": "checked24b",
      "ref": "$n.checked24b",
      "type": "money"
    },
    {
      "id": "newStdDed",
      "ref": "$n.newStdDed",
      "type": "money"
    },
    {
      "id": "newTaxable",
      "ref": "$n.newTaxable",
      "type": "money"
    },
    {
      "id": "newSlabTax",
      "ref": "$n.newSlab",
      "type": "money"
    },
    {
      "id": "newRebate87A",
      "ref": "$n.newRebate87A",
      "type": "money"
    },
    {
      "id": "newMarginalRelief",
      "ref": "$n.newMarginalRelief",
      "type": "money"
    },
    {
      "id": "newTaxAfterRebate",
      "ref": "$n.newTaxAfterRebate",
      "type": "money"
    },
    {
      "id": "newSurcharge",
      "ref": "$n.newSurcharge",
      "type": "money"
    },
    {
      "id": "newCess",
      "ref": "$n.newCess",
      "type": "money"
    },
    {
      "id": "newTotalTax",
      "ref": "$n.newTotalTax",
      "type": "money"
    },
    {
      "id": "newNetIncome",
      "ref": "$n.newNetIncome",
      "type": "money"
    },
    {
      "id": "newSlabBreakdown",
      "ref": "$n.newSlab.breakdown",
      "type": "breakdown"
    },
    {
      "id": "oldStdDed",
      "ref": "$n.oldStdDed",
      "type": "money"
    },
    {
      "id": "oldExtraDed",
      "ref": "$n.oldExtraDed",
      "type": "money"
    },
    {
      "id": "oldTotalDed",
      "ref": "$n.oldTotalDed",
      "type": "money"
    },
    {
      "id": "oldTaxable",
      "ref": "$n.oldTaxable",
      "type": "money"
    },
    {
      "id": "oldSlabTax",
      "ref": "$n.oldSlabTax",
      "type": "money"
    },
    {
      "id": "oldRebate87A",
      "ref": "$n.oldRebate87A",
      "type": "money"
    },
    {
      "id": "oldTaxAfterRebate",
      "ref": "$n.oldTaxAfterRebate",
      "type": "money"
    },
    {
      "id": "oldSurcharge",
      "ref": "$n.oldSurcharge",
      "type": "money"
    },
    {
      "id": "oldCess",
      "ref": "$n.oldCess",
      "type": "money"
    },
    {
      "id": "oldTotalTax",
      "ref": "$n.oldTotalTax",
      "type": "money"
    },
    {
      "id": "oldNetIncome",
      "ref": "$n.oldNetIncome",
      "type": "money"
    },
    {
      "id": "oldSlabBreakdown",
      "ref": "$n.oldSlabBreakdown",
      "type": "breakdown"
    },
    {
      "id": "regimeCompare",
      "ref": "$n.regimeCompare",
      "type": "comparison"
    },
    {
      "id": "taxDiff",
      "ref": "$n.taxDiff",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "compare"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "IN-IT-SPOT1-12L-NEW-WINS",
      "IN-IT-SPOT2-15L-NEW-WINS",
      "IN-IT-SPOT3-20L-NEW-WINS",
      "IN-IT-SPOT4-20L-OLD-WINS",
      "IN-IT-SPOT5-550K-BOTH-ZERO",
      "IN-IT-NEW-1275K-87A-EXACT-ZERO",
      "IN-IT-NEW-1285K-MARGINAL-RELIEF",
      "IN-IT-NEW-5075005-SURCHARGE-MR-CONSERVATION",
      "IN-IT-OLD-80PLUS-5L-ZERO",
      "IN-IT-OLD-550L-37PCT-SURCHARGE",
      "IN-IT-TIE-AT-ZERO"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "comparison",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
