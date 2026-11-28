# 彭立勛博士 互動設計平台

Dr. Lihsun PENG’s Interactive Design Platform

公開網址：https://lihsunpeng.github.io/lihsun-studio/?v=5

這是包在三個既有專案外面的總入口。點卡片會用新分頁打開原本的網址，那三個專案的連結、倉庫都不會被改動。

## 三個既有專案（原網址不變）

- 台北建築島 https://lihsunpeng.github.io/taipei-arch-island/?v=50
- 3D 辦公室 https://lihsunpeng.github.io/lixun-office-3d/index.html?v=20261122c
- 希臘三柱式 3D https://lihsunpeng.github.io/greek-orders-3d/?v=4
- 石板路上的足跡 3D https://lihsunpeng.github.io/europe-footsteps-3d/?v=2（2026-11-23 加入）
- 海報構圖｜20 世紀初經典海報黃金比例示範 https://lihsunpeng.github.io/lihsun-studio/posters/?v=1（2026-11-29 加入，放在本倉庫 `posters/` 資料夾）

## 如何新增一個專案

編輯 `projects.json`，在 `projects` 陣列加一筆，並把縮圖放到 `thumbs/`。欄位說明見 SOP。把「即將推出」佔位卡改成正式資料，或另加一筆都可以。改完後把 `index.html`、`styles.css`、`app.js` 裡的 `?v=` 與 `app.js` 的 `VERSION` 加一號，再發布。
