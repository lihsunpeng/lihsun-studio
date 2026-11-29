# 彭立勛博士 互動設計平台

Dr. Lihsun PENG’s Interactive Design Platform

公開網址：https://lihsunpeng.github.io/lihsun-studio/?v=7

這是包在既有專案外面的總入口。點卡片會用新分頁打開原本的網址，各專案的連結、倉庫都不會被改動。分類按鈕以各專案為題目，中英對照；已沒有「教學」分類。

## 作品（原網址不變）

- 自我介紹影片：我是彭立勛：退休後把教室搬到世界（55 秒） https://lihsunpeng.github.io/lihsun-studio/intro/?v=1（2026-11-29 加入，放在本倉庫 `intro/`，網頁用 1280×720 H.264）
- 台北建築島 https://lihsunpeng.github.io/taipei-arch-island/?v=50
- 3D 辦公室 https://lihsunpeng.github.io/lixun-office-3d/index.html?v=20261122c
- 希臘三柱式 3D https://lihsunpeng.github.io/greek-orders-3d/?v=4
- 石板路上的足跡 3D https://lihsunpeng.github.io/europe-footsteps-3d/?v=3
- 海報構圖｜20 世紀初經典海報黃金比例示範 https://lihsunpeng.github.io/lihsun-studio/posters/?v=2（放在本倉庫 `posters/` 資料夾）

## 如何新增一個專案

編輯 `projects.json`，在 `projects` 陣列加一筆，並把縮圖放到 `thumbs/`。同時在 `categories` 加一個與該專案對應的分類（中英標籤）。把「即將推出」佔位卡改成正式資料，或另加一筆都可以。改完後把 `index.html`、`styles.css`、`app.js` 裡的 `?v=` 與 `app.js` 的 `VERSION` 加一號，再發布。
