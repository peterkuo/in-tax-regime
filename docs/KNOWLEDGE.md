# in-tax-regime 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `in-tax-regime` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓印度納稅人（受薪族與自營業者）在手機上 1 秒並排比較 **FY 2025–26 新稅制（Section 115BAC：₹75k 標準扣除、87A 減免最高 ₹12L 免稅）** 與 **舊稅制（80C / 80D / HRA / 24(b) 房貸利息）** 的實際應納稅額、每月實領與損益平衡扣除門檻。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`IN`)**：僅針對印度（IN）個人所得稅制設計，公開清單標記 `data-region="IN"`。
- **語系規則**：產品內文 UI 支援 `hi`（印地文）＋ `en`（英文），其餘語言依規範回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。
- **雙導流按鈕**：`#moreApps` 固定放「？」彈窗底部（不放主頁）；`#share` 放主頁結果比較高動機處（R053）。
- **100% 本機試算＋明確免責**：所有收入與扣除額只存本機 `localStorage`，零上傳、零外部 CDN，結果區與「？」頁面明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 FY 2025–26 官方常數來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「India FY 2025-26 New Tax Regime (₹75k standard deduction, enhanced Section 87A rebate up to ₹12L) vs Old Regime (80C, 80D, HRA, home loan interest) side-by-side」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜FY 2025–26 新制 87A 邊際救濟（Marginal Relief）｜新制課稅所得 ≤ ₹12,00,000（受薪族總所得 ≤ ₹12,75,000）全額免稅，但超過 ₹12L 一點點時稅額不可暴衝，須套用 `taxAfterRebate <= taxableIncome - 1200000` 邊際救濟上限，否則 ₹12.1L 會跳出 ₹61,500 的不合理崖線。
- `2026-12-27`｜舊制損益平衡扣除額（Breakeven Deduction）｜使用二分搜尋計算在目前總所得與年齡級距下，舊制除了 ₹50k 標準扣除以外還需多少額外扣除（80C/80D/HRA/24b）才能打平新制稅額，幫助使用者一眼判斷是否值得保留舊制。
- `2026-12-27`｜離線封存與白名單｜`offline.html` 僅保留 `#moreApps` 與 `#feedback` 兩組外部白名單連結，禁止其他 `href`/`src`、禁止 `localStorage.clear()` 或 `Object.keys(localStorage)`。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜印度數字千分位 (`en-IN`) 與 Lakh/Crore 標示｜金額全面採 `toLocaleString('en-IN')`（如 `₹12,75,000`）與 `tabular-nums` 等寬排版，並在總收入旁顯示 `₹15.00 L` 輔助標記，符合印度本地閱讀習慣。
- `2026-12-27`｜純內聯 SVG 稅負曲線｜從 ₹4L 繪製至對應總收入區間，標示受薪 `87A ≤₹12.75L` 免稅門檻與當前所得座標點，無任何外部圖表依賴。

### 🚫 故意不做／已否決方案
- 不納入資本利得（STCG/LTCG）、加密貨幣（VDA 30%）等特殊稅率所得與雇主提撥 NPS 80CCD(2)，避免主畫面複雜度膨脹並於說明區清楚標註範圍。

## 📥 第四層：近期討論收件區（待壓縮）

- `2027-01-01`｜`calculator-kit` v1.1.0 單一引擎同位取代（v003）｜`calc.js` 改為 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)` 薄轉接層（事實來源：`tools/calculator-kit/descriptor.json`），完整承接 phase6（`syncAmountRange`、`copyWithSelection`）與 phase9（`#language` 移入彈窗、手機單行標題列）修改，並補齊 `LAW_META`／`reviewDue`（`2027-04-01`）低調黃條提醒，清除 2 項 `stability-lint --strict` 警告。
- `2027-01-01`｜修正舊版附加稅邊際救濟 `.50` 捨入溢位 Bug｜舊版 `calc.js` 對 `rawSlabTax` 與 `rawSurcharge` 分別執行 `Math.round()`，在 `₹50,00,005`（課稅所得，`.50` 端點）會得出 `10,80,002 + 4 = 10,80,006`（超出法定上限 `10,80,005`）；新版改為先確定整數盧比 `slabTax`，再以 `cappedTotal - taxAfterRebate` 計算 `surcharge`，在 1,500 組三方對拍中修正 112 筆浮點／捨入誤差且 0 回歸。
- `2027-01-01`｜共用庫限制筆記｜`calculator-kit` 的 `parseStrictInputNumber` 僅接受 3 位標準分組（`1,500,000`），不接受印度 `2-2-3` 分組（`15,00,000`）；R230 probe 暫用標準分組並已透過 `audit.mjs submit` 提案共用庫強化。
- `2027-01-01`｜Descriptor 常數踩坑｜撰寫舊制附加稅門檻累計稅額時，應以基準 `50L` 起算之累積差額（`2Cr - 50L = 1.5Cr → 45,00,000`；`5Cr - 50L = 4.5Cr → 1,35,00,000`），而非相鄰門檻差；已由 1,500 組獨立 BigInt 三方對拍當場攔截修正並通過 `0 regressions`。
