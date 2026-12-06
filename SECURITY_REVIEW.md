# v2.30 安全檢查（本機、非獨立稽核）
範圍：使用 v2.29 累積 ZIP 的程式，未比對 live GitHub 或 Cloudflare 實際設定。

## 本次修正
- Worker JSON 嚴格媒體類型、UTF-8、8 KiB 上限及無效資料 400；未預期異常保留通用 503。
- Access JWKS 5 秒逾時、拒絕 redirect；JWT nbf 型別及有效時間檢查。
- Siteverify 拒絕 redirect，既有 action/hostname/有效期及 fail-closed 保留。
- 帳號表單捕捉送出模式及修訂序號，避免推導或 Turnstile 等待時切換模式造成錯誤端點；已送達伺服器的請求不能撤銷。
- 首頁、管理後台、status API 版本一致。

## 現有安全設計與剩餘風險
- 密碼：瀏覽器 PBKDF2-SHA256 600000 次；proof 為可重放的密碼等效值，必須使用 HTTPS，禁止記錄 proof。伺服器以隨機 salt 和 LOG_HMAC_SECRET 做 HMAC；不是 PAKE，不能宣稱抗重放或完整密碼安全。日後考慮獨立帳號 pepper、標準伺服器 KDF 或 WebAuthn；不得直接輪換既有 HMAC secret，否則既有帳號復原與登入可能失效。客戶端長度限制不是伺服器可證明的密碼強度。
- Session：隨機 256-bit token、資料庫 SHA256 digest、Secure/HttpOnly/SameSite=Strict、7 天。復原撤銷舊 Session；復原更新及 Session 撤銷目前為分開 D1 操作，需進一步測試併發及部分失敗。登入限流可被用來耗盡指定帳號的配額；需測試濫用及可用性。
- Access：後端 JWT 檢查；正式必須確認 /admin、/admin/*、/api/* run_worker_first，不可讓靜態資產優先繞過。Access Cookie、到期、錯誤身份與匿名路徑需驗收。
- CSP：保留既有 meta policy（含 unsafe-inline、wasm-unsafe-eval、Turnstile 來源）；不能宣稱完全防 XSS。正式需保留 CSP 測試 OCR/WASM/Turnstile，並評估 HTTP frame-ancestors 等加固。過往測試移除 CSP，非正式證據。
- Analytics：唯讀最小權限 token，僅後端。正式 schema、計費與抽樣待驗證；不可將 requests 視為訪客人數。
- 清理：明確 allowlist、500 筆限制、確認及同源保護；未啟用自動刪除。既有 cron no-op，正式需確認排程；舊 LOG 清除前先預覽及確認。
- D1：已有 expiry、owner 等索引；未做正式 query plan 或負載測試。全表 COUNT 隨資料增加可能耗額度。Turnstile 不會阻擋所有 HTTP 請求，也非全站 DDoS 保證。
- 本機 ZIP 不代表 live Git 歷史安全；正式需秘密掃描、檢查歷史、依賴版本及授權。未確認第三方素材授權是正式發布阻擋項，不可自動批准。
