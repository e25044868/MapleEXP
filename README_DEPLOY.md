# MapleEXP v2.25 部署與驗收

既有公開 GitHub、Cloudflare Workers 與 GitHub Pages 保留。Cloudflare 提供 API；GitHub Pages 只提供計算器，留言與統計功能顯示不可用。離線 v2.24 保持原樣，完全不連 API。

## 首次設定（先完成再推送）
1. Cloudflare Dashboard → Storage & databases → D1 → Create database，名稱 `mapleexp-db`，記下 Database ID（UUID，非 API 金鑰）。
2. 在本機 PowerShell 執行 `npx wrangler login`（需 Node.js/npm）。同意 Cloudflare 授權。`npx wrangler whoami` 確認帳戶。
3. 解壓 ZIP 後，於既有 Git 專案根目錄執行套件的 `Deploy-v225.ps1`（見主對話），它要求 D1 UUID、套用 migration、建立 HMAC secret 後才提交。不要將 secret 寫進 Git。
4. Cloudflare Zero Trust → Access → Applications → Add an application → Self-hosted。用同一個 application 保護 `mapleexp.code-eng-541.workers.dev/admin*` 及 `mapleexp.code-eng-541.workers.dev/api/admin/*`（確認 path matching 規則，首頁不受保護）。登入方式選 One-time PIN，Allow policy 只允許本人 Email。記下 Application Audience (AUD) 與 Team domain（`xxx.cloudflareaccess.com`）。如果後台不允許 workers.dev 路徑，改用自有網域或獨立管理 Worker；不要開啟整站 Access，也不要移除 JWT 檢查。
5. Worker Settings → Variables and Secrets：設定 `ACCESS_TEAM_DOMAIN`、`ACCESS_AUD`、`ADMIN_EMAIL`。可用 `npx wrangler secret put ACCESS_TEAM_DOMAIN`、`npx wrangler secret put ACCESS_AUD`、`npx wrangler secret put ADMIN_EMAIL`。每次在提示輸入，不提交值。無設定時管理 API 一律 403。若 Access 未設定，留言仍可提交，但無法審核。
6. Cloudflare Web Analytics 可在後台另行設定；本版未加入 beacon。正式部署後先測試首頁、無同意時無事件、同意後 D1 events、留言待審核、未登入 admin 403/Access 登入頁、登入後審核和匯出。未經同意不要測試真實角色名稱。

## 技術與隱私
- API 收集明確同意後的瀏覽器隨機識別碼及事件；非真正登入，清除儲存後無法恢復。原始 IP 不入 D1；用每日 HMAC quota key 限流。每 IP 每日事件 100、留言 5、刪除 5，非全面抗 DDoS；Turnstile 尚未整合。
- OCR 截圖及整隊角色名稱不傳送。本人另選且同意時，名字經 HTTPS 傳至 Worker 即時 HMAC；只存代碼，不儲存原名。此為代碼化資料而非完全匿名。公開留言內文可能由使用者自行填入個資，管理者應審核移除。
- 每日 cron 清理 30 天事件、逾期 quota 及 90 天未公開留言；已公開留言保留至管理者隱藏後依未公開保留規則清理。刪除本人統計使用瀏覽器持有的隨機 UUID 作為刪除憑證，勿公開它。
- 管理端 JWT 驗證 issuer、audience、期限、Email、RS256 簽章。正式 Access 登入、D1 與 cron 仍待驗收。靜態網站資源不需要 Worker 執行，API 受免費額度限制。
- 來源：https://developers.cloudflare.com/workers/static-assets/binding/ 、https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/ 、https://developers.cloudflare.com/d1/reference/faq/
