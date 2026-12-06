# v2.28.2 Turnstile（未部署）
累積更新：從 v2.27.3、v2.28、v2.28.1 更新。需 Node.js 22+。現階段不用部署。
正式發布前，在 Cloudflare Turnstile 建立 Managed widget，允許 mapleexp.code-eng-541.workers.dev，取得 Site Key 與 Secret Key。使用 Wrangler secret put TURNSTILE_SITE_KEY --name mapleexp 及 wrangler secret put TURNSTILE_SECRET_KEY --name mapleexp 分別設定；不要把 Secret Key 放入 Git 或貼到聊天。預設 hostname 為正式網站；如日後改域名，須設定 TURNSTILE_HOSTNAME 並更新 widget 允許的域名。未配置兩組金鑰或 Siteverify 故障時，留言/註冊拒絕（不降級放行）。計算、OCR、登入及其他既有功能不受此驗證限制。部署確認提示只是人工確認，不會查驗遠端 Secret 的值。Analytics 設定見 README_V2281.md。
驗證於送出時按需載入，成功或失敗後移除 widget，下次重新取得 token；後端校驗 token 長度、action、hostname、challenge_ts、success，8 秒逾時。既有 D1 限流仍保留，驗證失敗不寫 D1。注意 Siteverify 的重複 token 拒絕具最終一致性，不宣稱絕對防止同步重放；未添加 D1 token 表。未配置網路層額外限流，後續可依實際濫用狀況評估。
本機 Node 語法、5 組 mock API/SQLite 測試通過；未驗證真實 widget、瀏覽器 CSP、PowerShell 執行、正式 Cloudflare。需於最終驗收確認缺少 token、錯誤 action/hostname、過期、重複送出、錯誤金鑰、既有登入與留言管理。
官方文件：https://developers.cloudflare.com/turnstile/get-started/server-side-validation/ 、 https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/ 、 https://developers.cloudflare.com/turnstile/reference/content-security-policy/
