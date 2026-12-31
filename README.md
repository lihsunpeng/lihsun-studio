# 彭立勛博士 互動設計平台

Dr. Lihsun PENG’s Interactive Design Platform

公開網址：https://lihsunpeng.github.io/lihsun-studio/?v=65

這是包在既有專案外面的總入口。點卡片會用新分頁打開原本的網址，各專案的連結、倉庫都不會被改動。分類按鈕以各專案為題目，中英對照；已沒有「教學」分類。

## 作品（原網址不變）

- 2026 行旅創生｜年度回顧 https://lihsunpeng.github.io/lihsun-studio/2026-recap/（2026-12-31 加入，放在本倉庫 `2026-recap/`：三十張年度照片、三個關鍵切面與新年祝福）

- 自我介紹影片：我是彭立勛：退休後把教室搬到世界（55 秒） https://lihsunpeng.github.io/lihsun-studio/intro/?v=12（2026-11-29 加入，放在本倉庫 `intro/`，網頁用 1280×720 H.264）
- 台北建築島 https://lihsunpeng.github.io/taipei-arch-island/?v=71
- 3D 辦公室 https://lihsunpeng.github.io/lixun-office-3d/index.html?v=14
- 希臘五柱式 3D https://lihsunpeng.github.io/greek-orders-3d/?v=17
- 石板路上的足跡 3D https://lihsunpeng.github.io/europe-footsteps-3d/?v=22
- 海報構圖｜20 世紀初經典海報黃金比例示範 https://lihsunpeng.github.io/lihsun-studio/posters/?v=22（放在本倉庫 `posters/` 資料夾）
- 文藝復興作品｜黃金比例分割 https://lihsunpeng.github.io/lihsun-studio/renaissance/?v=12（2026-12-06 加入，放在本倉庫 `renaissance/`：15 件繪畫與雕塑、網格與螺旋可翻轉、逐部位「對得上」表格與局部放大圖、3D 導覽小人、色彩計劃［主架構布拉諾］、心智圖；底色與每週輪替沿用 `theme/rotate_theme.py`，新檔一律使用當週色票 hex）
- 特赦卡 The Pardon Card https://lihsunpeng.github.io/lihsun-studio/pardon/?v=9（2026-12-06 加入，放在本倉庫 `pardon/`：新作 10 秒短片、原作短片、第一／二／三版圖像同一頁，並有中英對照的作品理念、創作背景與特赦卡意義；底色沿用當週淺草綠 #B5D99C。尚未上線，待週五 17:00 再推送）
- 減肥肚的各種鍛鍊 Belly-Trim Workout Collection https://lihsunpeng.github.io/lihsun-studio/daily9/?v=24（2026-12-06 加入，放在本倉庫 `daily9/`：35 個動作由淺到深、含進階椅子腹肌四式與軍事訓練五式，中英對照；本頁色彩固定，不納入每週底色輪替；全頁不用粉紅色）

## 如何新增一個專案

編輯 `projects.json`，在 `projects` 陣列加一筆，並把縮圖放到 `thumbs/`。同時在 `categories` 加一個與該專案對應的分類（中英標籤）。把「即將推出」佔位卡改成正式資料，或另加一筆都可以。改完後把 `index.html`、`styles.css`、`app.js` 裡的 `?v=` 與 `app.js` 的 `VERSION` 加一號，再發布。


## 每週換底色（2026-12-04 起，每週日 05:42，routine 05-00）

五週一輪，從 2026-12-06 起算：1 淺草綠 #B5D99C（2026-12-06 起）、2 天空藍 #A7D3F2、3 奶油黃 #F7E3A1、4 珊瑚橘 #F6A57A、5 薄荷綠 #A8E6CF（週數 ＝ 天數÷7 對 5 取餘）。不可使用粉紅色。

做法：`python3 theme/rotate_theme.py [週次]`。腳本依 `theme_state.txt`（目前週次）把五個網站「外殼」檔（本倉庫、台北島、3D 辦公室、希臘柱頭、石板路的 css／index.html／extras）內的色票色碼換成下一週的色票（底色、主色、深色、文字色、淡色、邊線，含各頁「色彩計劃」色票），3D 場景程式碼不動。每組色票的文字對比已設計成 WCAG AA（深色字在底色 ≥ 4.5、白字在主色鈕 ≥ 4.5）。換完後 `?v=` 加一號、curl 驗 200、三種尺寸（1440×900、390×844、390×664）跑 qa_page.py。
