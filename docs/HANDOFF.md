# in-tax-regime 接手紀錄

## 專案定位與地區標記
- **產品名稱**：IN New vs Old Tax Regime（中文：印度新舊所得稅制雙軌比較／印地文：`नई बनाम पुरानी कर व्यवस्था (भारत)`）
- **Slug / Repo**：`in-tax-regime` / `peterkuo/in-tax-regime`
- **地區分類**：**(A) 類硬地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IN`**（公開清單 `webApps` 標記 `data-region="IN"`）。
- **語系政策**：產品內文 UI 支援 `hi`（印地文）＋ `en`（英文），其餘首選語系依規範回退 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附印度地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。
- **雙導流按鈕**：`id="moreApps"` 固定置於「？」彈窗底部（`https://peterkuo.github.io/webApps/`，無參數，未放主頁）；`id="share"` 依 R053 置於主頁比較結果區。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 保留 `#moreApps` 與 `#feedback` 兩組外部白名單連結，內含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-tax-regime --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-tax-regime
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：**已完成本機獨立 Git 提交與驗收，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（依 GH 單線發布解耦規範，本對話不執行 `gh repo create` / `git push`）。
- **預期公開網址**：`https://peterkuo.github.io/in-tax-regime/`（Public Repo `peterkuo/in-tax-regime`，`main` 分支 `/` 根目錄部署）
- **公開清單標記規格**：**(A) 類硬地區限定**、`data-region="IN"`、`Beta` 標籤。
- **Local 測試清單**：已透過 `catalog.mjs --add in-tax-regime "IN New vs Old Tax Regime"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 India FY 2025–26 新制 ₹75k 標準扣除／₹12L 87A 減免與邊際救濟、舊制 80C/80D/HRA/24(b) 與損益平衡二分搜尋、`(A)` 類 `hi`+`en` 語系回退、18 語系 `directory-names.json`、離線白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-tax-regime --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-tax-regime`（重度併發閘門槽位保護下）：PASS（5/5 gates）
- 無頭 Edge 深度檢查（`390x844` 手機版 Hit-Test 與 ≥44px 按鈕檢查、`hi` 語系切換、`?` 彈窗 `#moreApps`/`#feedback` 位置、`₹12.75L` 免稅驗算、Reset＋Undo、`file://offline.html`）：ALL PASS（0 errors、0 overflow、0 occluded）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：India Union Budget 2025 / FY 2025–26 (AY 2026–27) — 新制 Section 115BAC（受薪 ₹75,000 標準扣除、0%–30% 七級稅率、Section 87A 最高 ₹60,000 減免至 ₹12L 課稅所得＋邊際救濟、附加稅上限 25%＋4% Cess）與舊制（₹50,000 標準扣除、80C 最高 ₹1.5L、80D 最高 ₹1L、HRA 10(13A)、24(b) 最高 ₹2L、年齡免稅門檻 `<60 / 60–79 / 80+`、87A 減免 ₹12,500 至 ₹5L 課稅所得＋4% Cess）。

## 已知限制與下一步
- 本試算聚焦居住者個人一般薪資／事業所得，未納入資本利得（STCG/LTCG）、加密資產（VDA 30%）、雇主提撥 NPS 80CCD(2) 與各邦 Professional Tax。
- **下一步**：由常駐窗口「**GH 發布員**」接手建立 `peterkuo/in-tax-regime`、推送 `main`、啟用 GitHub Pages、線上煙霧檢查並投遞 `directory-queue`（標記 `data-region="IN"`、`Beta`）。
- 日後轉正（移除 `Beta`）前須補足 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T02:50:17.099Z
- **GitHub 儲存庫**：https://github.com/peterkuo/in-tax-regime（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/in-tax-regime/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs in-tax-regime --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
