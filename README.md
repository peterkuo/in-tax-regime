# IN New vs Old Tax Regime (`in-tax-regime`)

**Live App**: https://peterkuo.github.io/in-tax-regime/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable side-by-side India Income Tax comparator for **FY 2025–26 (AY 2026–27)**. Compares the **New Tax Regime (Section 115BAC)** — including the ₹75,000 standard deduction and enhanced Section 87A rebate up to ₹12,00,000 taxable income (₹12.75L for salaried) — against the **Old Tax Regime** with Section 80C, 80D, HRA, and Section 24(b) home loan interest deductions.

> **Disclaimer**: For local estimation reference only — not official tax, financial, or legal advice. Models Resident Individual FY 2025–26 Union Budget 2025 constants in India (`IN` only). Special-rate income (capital gains, crypto/VDA) and employer NPS u/s 80CCD(2) are excluded.

## Features

- **Side-by-Side Regime Verdict**: Instant tax comparison showing annual & monthly savings, taxable income, effective tax rate, and monthly in-hand pay.
- **FY 2025–26 New Regime Accuracy**: Models the revised 0%–30% slabs, ₹75,000 salaried standard deduction, Section 87A rebate up to ₹60,000 (₹0 tax up to ₹12L taxable / ₹12.75L gross salary), 87A marginal relief, surcharge with marginal relief, and 4% Health & Education Cess.
- **Old Regime Deductions & Breakeven Threshold**: Adjust Section 80C (max ₹1.5L), 80D (max ₹1L), HRA exemption u/s 10(13A), and Home Loan Interest u/s 24(b) (max ₹2L), plus age brackets (`<60`, `60–79`, `80+`). Computes the exact breakeven deduction needed to beat the New Regime.
- **Tax Curve & Detailed Breakdown**: Pure inline SVG chart comparing both regimes across gross income levels plus a row-by-row calculation table.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero uploads, zero runtime CDN dependencies.
- **Languages**: Supports English (`en`) and Hindi (`hi`) UI per `(A)`-class region-specific rules (`IN`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/in-tax-regime/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
