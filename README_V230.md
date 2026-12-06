# v2.30 累積更新部署指南（暫不執行）
以 v2.29 ZIP 為基礎，包含 v2.28–v2.30 增量更新；基礎 v2.27.3 或 v2.28.x/v2.29。保留既有 wrangler.jsonc、D1 綁定、Secrets 及 OCR 大型資源。
最終統一部署前：核對 SECURITY_REVIEW、TODO、THIRD_PARTY_NOTICES。確認授權、正式 Turnstile 與 Analytics 設定後，再執行 Deploy-v230.ps1；其會修改本機並測試後 push，非 dry run。不要在目前開發階段執行。失敗則保留工作目錄供檢查，不自動 reset。腳本在本機 PowerShell 未驗證。無新增 migration；既有帳號與留言保留。
