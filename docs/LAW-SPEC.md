# LAW-SPEC: India FY 2025–26 / 2026–27 Old vs New Tax Regime Comparison (Sec 115BAC) (`in-tax-regime`)

## 1. Metadata & Effective Window
- **App Slug**: `in-tax-regime`
- **Jurisdiction**: India (IN — Income Tax Department / CBDT)
- **Statute / Scheme**: Income Tax Act 1961 — New Regime FY 2025–26 / 2026–27 (₹75k Std Ded, 0/5/10/15/20/25/30% at 4L–24L, Sec 87A ₹12L Rebate) vs Old Regime (₹50k Std Ded, 0% <= ₹2.5L, 5% ₹2.5–5L, 20% ₹5–10L, 30% > ₹10L, Sec 87A ₹5L Rebate, Chapter VI-A Deductions 80C/80D/HRA) + 4% Cess
- **Active Law Window**: `2025-04-01` to `2027-03-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: INR (₹); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Income Tax Department of India (incometaxindia.gov.in) | Tax Calculator — Old Tax Regime vs New Tax Regime (FY 2025–26 / AY 2026–27 & FY 2026–27) | https://www.incometaxindia.gov.in/ |
| S2 | Ministry of Finance India (Union Budget) | Finance Act 2025 — Section 115BAC Revised New Regime Slabs & ₹12 Lakh Section 87A Rebate | https://www.indiabudget.gov.in/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossSalaryInr` | number | `>= 0` | `1500000` | Gross annual salary in INR (under age 60 resident individual). |
| `oldRegimeDeductionsInr` | number | `>= 0` | `200000` | Total Chapter VI-A + HRA exemptions claimed ONLY under Old Regime (e.g. 80C ₹1.5L + 80D + 80CCD(1B) + HRA). |

### 3.2 Core Statutory Constants (FY 2025–26 / 2026–27, S1, S2)
1. **New Regime**: Std deduction **`₹75,000`**; slabs `4L / 8L / 12L / 16L / 20L / 24L` (`0/5/10/15/20/25/30%`); Sec 87A full rebate `<= ₹12,00,000` (with marginal relief); `+ 4%` cess.
2. **Old Regime (<60)**: Std deduction **`₹50,000`** + `oldRegimeDeductionsInr`; slabs `0% <= 2.5L`, `5% 2.5L–5L`, `20% 5L–10L`, `30% > 10L`; Sec 87A full rebate `<= ₹5,00,000`; `+ 4%` cess.

### 3.3 Exact Calculation Algorithm
```text
# New Regime:
Tn = max(0, grossSalaryInr - 75000)
newRaw = newSlabs(Tn)
newTaxInr = round2(((Tn <= 1200000) ? 0 : min(newRaw, Tn - 1200000)) * 1.04)

# Old Regime:
To = max(0, grossSalaryInr - 50000 - oldRegimeDeductionsInr)
oldRaw = 0.05 * max(0, min(To, 500000) - 250000)
       + 0.20 * max(0, min(To, 1000000) - 500000)
       + 0.30 * max(0, To - 1000000)
oldTaxInr = round2(((To <= 500000) ? 0 : oldRaw) * 1.04)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Gross ₹12,00,000, Old deductions ₹2,00,000 -> New tax ₹0; Old taxable ₹9,50,000 -> raw ₹1,02,500 + 4% = ₹1,06,600 -> New wins)**: `grossSalaryInr=1200000, oldRegimeDeductionsInr=200000, newTaxInr=0, oldTaxInr=106600` (S1, S2).
2. **Case 2 (Gross ₹15,00,000, Old deductions ₹1,50,000 -> New taxable ₹14,25,000 -> raw ₹93,750 + 4% = ₹97,500; Old taxable ₹13,00,000 -> raw ₹2,02,500 + 4% = ₹2,10,600 -> New wins)**: `grossSalaryInr=1500000, oldRegimeDeductionsInr=150000, newTaxInr=97500, oldTaxInr=210600` (S1).
3. **Case 3 (Gross ₹20,00,000, Old deductions ₹5,00,000 -> New taxable ₹19,25,000 -> raw ₹1,85,000 + 4% = ₹1,92,400; Old taxable ₹14,50,000 -> raw ₹2,47,500 + 4% = ₹2,57,400 -> New wins)**: `grossSalaryInr=2000000, oldRegimeDeductionsInr=500000, newTaxInr=192400, oldTaxInr=257400` (S1).
4. **Case 4 (Gross ₹20,00,000, Old deductions ₹8,00,000 -> New tax ₹1,92,400; Old taxable ₹11,50,000 -> raw ₹1,57,500 + 4% = ₹1,63,800 -> Old wins)**: `grossSalaryInr=2000000, oldRegimeDeductionsInr=800000, newTaxInr=192400, oldTaxInr=163800` (S1).
5. **Case 5 (Low income ₹5,50,000, Old deductions ₹0 -> New ₹0; Old taxable ₹5,00,000 exact -> Old Sec 87A rebate -> ₹0)**: `grossSalaryInr=550000, oldRegimeDeductionsInr=0, newTaxInr=0, oldTaxInr=0` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified India FY 2025-26/2026-27 Old vs New tax regime slabs, standard deductions (₹75k vs ₹50k), Sec 87A rebates (₹12L vs ₹5L), and 4% cess across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B7 IN-IT | `verified-enacted-in-force` | MATCH (LOW): calc.js compareRegimes matches FY 2025-26/2026-27 New vs Old slabs, rebates, marginal relief, and all 5 spot checks to exact rupee. | S1, S2 |
