# 弓手求生 — GitHub Pages 部署說明

本資料夾已將 **遊戲本體** 與 **模型／材質檔案** 拆開存放，並全部使用相對路徑（`./`），可直接部署至 GitHub Pages。

## 檔案結構

- `index.html`：網頁入口，依序載入模型模組與遊戲本體
- `game.js`：遊戲核心邏輯、UI、戰鬥、存檔與關卡系統
- `.nojekyll`：停用 GitHub Pages 的 Jekyll 處理，確保所有靜態檔案原樣載入
- `models/`：所有模型與材質（可單獨修改或替換）
  - `models/runtime.js`：模型與遊戲本體的橋接器與載入檢查
  - `models/gear-art.js`：裝備、飾品、紀念品與道具圖示（`GEAR_ART`、`GEAR_FIT`）
  - `models/hero-wear.js`：角色防具穿戴外觀（`heroArmorStyle`、`drawHeroChest`、`drawHeroBoots`、`drawHeroGlove`、`drawHeroMask`、`drawHeroHelm`）
  - `models/bow-models.js`：弓與連弩模型（`bowLook`、`drawBow`）
  - `models/item-art.js`：道具、工具、寶石、小車模組與祭壇圖示（`ITEM_ART`、`drawItemArt`）
  - `models/mat-icons.js`：材料圖示（`matIcon`）

## GitHub Pages 部署步驟

1. 在 GitHub 建立一個 Repository（例如 `archer-survival`）。
2. 將 **整個資料夾內的所有檔案**（包含 `index.html`、`game.js`、`.nojekyll` 與 `models/` 資料夾）上傳到 Repository 的根目錄。
3. 進入 Repository 的 **Settings → Pages**：
   - **Source** 選擇 `Deploy from a branch`
   - **Branch** 選擇 `main`（或你的預設分支）與 `/ (root)`，點擊 **Save**。
4. 等待約 1～2 分鐘部署完成後，打開 GitHub Pages 網址即可正常遊玩！

## 裝備貼圖（自訂 PNG）

- `gear-tool.html`：裝備外觀調整工具。直接用瀏覽器開啟（放在遊戲資料夾內或另外開都可以），已內建全部頭盔、衣服、項鍊、鞋子、手套名單。
- `models/gear-png.js`：你的裝備貼圖設定（由工具匯出，覆蓋此檔後重新部署）。
- `models/gear-png-loader.js`：把設定套用到角色外觀的載入程式，不需修改。

流程：開啟 gear-tool.html → 選部位與裝備 → 匯入 PNG 並調整 → 按「匯出 gear-png.js」→ 覆蓋 `models/gear-png.js` → 重新整理（或重新部署）。
遊戲新增裝備後，可在遊戲開啟時於主控台（F12）輸入 `GearPng.exportNames()`，把下載的 gear-names.json 用工具的「匯入裝備名單」匯入。
