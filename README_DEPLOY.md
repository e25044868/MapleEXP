# MapleEXP v2.24 線上部署套件

- `docs/`：完整靜態網站，GitHub Pages 仍使用 main /docs。
- `wrangler.jsonc`：Cloudflare Workers Static Assets 設定，名稱 mapleexp；若控制台設定不同名稱，必須同步修改。
- `build.py`：Python 3 標準函式庫，從 v2.24 完整離線 HTML 重建網站：`python build.py <離線HTML路徑> <輸出目錄>`。
- `RELEASE_v2.24.md`：可加入既有 CHANGELOG 的版本紀錄。

控制台：Build command 留空；Deploy command `npx wrangler deploy`；Root directory `/`；Preview builds 與 Cloudflare Access 關閉。請先推送新檔案，再 Deploy 或重試建置。免費限制需以 Cloudflare 控制台最新說明為準。

測試環境：Chromium 1440×900，使用 Playwright 攔截 HTTPS 靜態請求並供應打包的原始資源；因沙箱禁止直接開啟測試 HTTP 網站，測試頁的 CSP self 改為模擬 HTTPS 主機。實際部署文件仍維持同源 CSP。首頁無 OCR 請求、預設 239/242/244、第一隊員 1.5x 308、切換 2x 376、比例模式 348 EXP、CSV 2x、OCR 字典 18383 字、合成 Lv. 95 辨識 LV.95、JS pageerror 0。真實截圖辨識及正式部署尚未驗證。第三方素材再散布授權尚待確認。

線上版資源均由同站下載，不會傳送隊伍截圖；無後端或外部 OCR API。離線版請另行保存至 releases/，不要放入 docs/。
