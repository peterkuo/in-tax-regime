# in-tax-regime 接手紀錄

## 專案定位與地區標記
- **產品名稱**：IN New vs Old Tax Regime（中文：印度新舊所得稅制雙軌比較／印地文：`नई बनाम पुरानी कर व्यवस्था (भारत)`）
- **Slug / Repo**：`in-tax-regime` / `peterkuo/in-tax-regime`
- **地區分類**：**(A) 類硬地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IN`**（公開清單 `webApps` 標記 `data-region="IN"`）。
- **語系政策**：產品內文 UI 支援 `hi`（印地文）＋ `en`（英文），其餘首選語系依規範回退 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附印度地區標示。
- **目前版本**：`v003 · Beta`（`version.js` 為 `v003`，頁首低調純文字顯示 `v003 · Beta by TaiOne`）。
- **計算核心**：已於 `v003` 完成 A 軌同位取代，單一引擎對齊 `calculator-kit` v1.1.0（`tools/calculator-kit/descriptor.json` → `calc-descriptor.js` ＋ `calc-kit.js`，`calc.js` 為零重複公式的薄轉接層）。
- **法規覆核窗**：`LAW_META.effectiveFrom = "2025-04-01"`、`effectiveTo = "2027-03-31"`、`reviewDue = "2027-04-01"`（`docs/LAW-SPEC.md` 已 `R0-VERIFIED`；逾期時顯示低調黃條提醒並維持開放試算）。
- **雙導流按鈕**：`id="moreApps"` 固定置於「？」彈窗底部（`https://peterkuo.github.io/webApps/`，無參數，未放主頁）；`id="share"` 依 R053 置於主頁比較結果區。

## Parity Matrix（v003 calculator-kit 同位取代）
| 功能／賣點 | 狀態 | 說明 |
|---|---|---|
| 新制 Sec 115BAC 累進稅率（0–30%，4L–24L）與 ₹75k 標扣 | `preserved` | `tier.progressive`（`roundAt: "total"`，`HALF_UP`） |
| 舊制年齡級距（`<60` / `60–79` / `80+`）與 ₹50k 標扣 | `preserved` | `oldSlabsUnder60` / `oldSlabs60to79` / `oldSlabs80plus` |
| 舊制扣除（80C ₹1.5L、80D ₹1L、HRA、24(b) ₹2L） | `preserved` | `round.clamp` 邊界與總扣除上限防護 |
| Sec 87A 減免與邊際救濟（新制 ≤₹12L、舊制 ≤₹5L） | `preserved` | 精確 BigInt 整數盧比運算 |
| 附加稅（Surcharge）與邊際救濟上限 | `corrected` | 修正舊版浮點獨立 `Math.round()` 在 `.50` 端點多收 ₹1 的問題（如課稅所得 `₹50,00,005` 舊版 `10,80,002 + 4 = 10,80,006`，新版精確為 `10,80,002 + 3 = 10,80,005`；1,500 組對拍中修正 112 筆） |
| 4% Health & Education Cess 與勝出比較／損益平衡二分搜尋 | `improved` | 改用 `compare.cost`＋單一引擎驅動二分搜尋與 41 點稅負 SVG 曲線 |
| 滑桿步距對齊（`syncAmountRange`）與複製回退（`copyWithSelection`） | `preserved` | 完整承接本機未提交之 phase6 v003 修復 |
| 語系選單移入「？」彈窗＋手機版標題列單行版面 | `preserved` | 完整承接本機未提交之 phase9 v003 修復 |
| `LAW_META` 與 `reviewDue` 黃條提醒（R130/R196） | `improved` | 清除原 `stability-lint` 2 項警告，達 `0 error / 0 warn` |
| `localStorage` 儲存鍵（`in-tax-regime.state.v1` / `in-tax-regime.language`） | `preserved` | 原鍵無損續用，雙向升級→修改→回退→再升級演練通過 |
| `sw.js`、`offline.html`、MIT License、18 語系目錄名 | `preserved` | 已納入 `calc-kit.js`、`calc-descriptor.js` 並重建單檔 |

## 本機預覽、測試與發布指令
```sh
node tools/offline.mjs
node --test tools/verify.mjs
node tools/state-test.mjs
node tools/preview.mjs
```
共用庫品質閘門（於 `C:\projects\webApp\webapp-kit` 執行）：
```sh
node tools/check-law-spec.mjs in-tax-regime --require-r0-verified
node tools/verify-calc-app.mjs in-tax-regime --require-law-spec --smoke
node tools/stability-lint.mjs in-tax-regime --strict
```

## 已測項目與結果（v003 calculator-kit 換代驗收）
- `node tools/check-law-spec.mjs in-tax-regime --require-r0-verified`：PASS（`R0-VERIFIED`，2 官方來源，5 筆 spot checks，2 筆雙核紀錄）
- 三方對拍（舊版 `calc.js` × 新版 `calculator-kit` × 獨立純 BigInt Oracle，1,500 組）：**PASS**（`oracleVerifiedCount: 1500/1500`、`regressions: 0`、`bothWrong: 0`、`unresolved: 0`、`invariantFailures: 0` / 4,500 次不變量、`legacyBugsFixed: 112`）
- 故意破壞突變測試（8 類）：8/8 攔截
- 雙向升級→修改→回退→再升級演練：PASS（含損毀 `v1` 原鍵保護驗證）
- `node --test tools/verify.mjs`：19/19 PASS
- `node tools/state-test.mjs`：PASS（`LAW_META` / `reviewDue` 邊界、邊際救濟守恆、損益平衡精確性、變形測試、狀態正規化）
- `node tools/verify-calc-app.mjs in-tax-regime --require-law-spec --smoke`：PASS（11/11 Oracle、6/6 R230 probes、鎖檔 byte-for-byte 一致、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）
- 無頭 Edge 實機雙端截圖自評（桌機 `1280×800`＋手機 `390×844`＋`hi` 彈窗＋R203 最短路徑＋`₹1Cr` 滑桿步距＋`file://offline.html`）：0 errors、0 overflow、0 `<44px` 小按鈕；評審團 2.1 自評 **94 / 100（0 P0 / 0 P1）**。

## 已知限制與後續交接事項
- 本試算聚焦居住者個人一般薪資／事業所得，未納入資本利得（STCG/LTCG）、加密資產（VDA 30%）、雇主提撥 NPS 80CCD(2) 與各邦 Professional Tax。
- 依本輪禁改 `webapp-kit` 共用庫限制，`webapp-kit/tools/regional-inventory.json` 尚未回填 `in-tax-regime` 換代狀態，請後續共用維護窗口同步。
- 日後 `parseStrictInputNumber` 若支援印度 `2-2-3` 千分位（如 `15,00,000`），可讓印度數字貼上輸入更貼合本地習慣（已透過 `audit.mjs submit` 投遞建議）。
- 發布紀錄：v001（2026-12-27，`681b830`）、v002（2026-12-27，`6bd4230`＋`8168e49` 補齊 `LAW-SPEC.md`）、v003（2027-01-01，本輪 `calculator-kit` v1.1.0 同位取代＋`history/v002.html` 封存，R162 自動推送與投遞 `directory-queue`）。
