# v2.28.1 Cloudflare Analytics
可直接從 v2.27.3 或 v2.28 使用 Deploy-v2281.ps1。保留既有 D1、Access、Secret；不新增 migration。Node 22+。

## 可選設定（部署後即可進行）
在 Cloudflare Account API tokens 建立 Custom token，只授權 Account / Account Analytics / Read，限制為自己的帳戶。不要用 Global API Key 或 Wrangler OAuth 憑證。不要傳送 token 給他人或提交 Git。
在本機 repo 逐一執行以下指令，於互動提示貼上對應值：

- `npx wrangler secret put CF_ANALYTICS_ACCOUNT_ID --name mapleexp`：Cloudflare Account ID
- `npx wrangler secret put CF_ANALYTICS_DATABASE_ID --name mapleexp`：mapleexp-db UUID
- `npx wrangler secret put CF_ANALYTICS_TOKEN --name mapleexp`：唯讀 token

未配置時不向 Cloudflare 發送 Analytics 請求；其他管理功能不受影響。每天 UTC 00:00（台灣 08:00）重置統計日期。請求數不是獨立訪客數，未加入 Web Analytics beacon；帳戶 Workers 統計可能不包含共用免費額度的其他來源，百分比不是計費餘額。Adaptive Analytics 可能抽樣、延遲、缺失，缺失顯示 —。每個 Worker isolate 快取約 120 秒，不持久保存、不寫 D1。正式 API 權限和 schema 可用性待實測。

官方參考：
- https://developers.cloudflare.com/analytics/graphql-api/getting-started/authentication/api-token-auth/
- https://developers.cloudflare.com/analytics/graphql-api/tutorials/querying-workers-metrics/
- https://developers.cloudflare.com/d1/observability/metrics-analytics/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/workers/platform/pricing/

本機測試：node tests/analytics-v2281.test.mjs、dashboard-v228.test.mjs、accounts.test.mjs、community-v2271.test.mjs 均通過。使用 mock fetch 與 SQLite；未實際連線正式 Cloudflare API，未執行瀏覽器或 PowerShell 部署測試。
