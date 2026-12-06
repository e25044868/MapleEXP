# MapleEXP 工程規範
- 個人專案預設 Codex，按需閱讀全域 $CODEX_HOME/standards 或 %USERPROFILE%/.codex/standards。
- 保留計算與 OCR 本機執行，禁止遊戲操作、自動玩家 LOG、原始截圖或角色 ID 上傳。雲端資料僅主動保存。
- 不改公式除非有實測與回歸；實測、推導及未驗證來源分開。
- 管理操作須 Access JWT 簽章、issuer、audience、email、有效期驗證及同源 POST；玩家 Session 與管理員權限分離。不得用瀏覽器開關作授權。
- 禁止提交 secrets、私人截圖、原始客戶端資料、資料庫或復原碼。第三方授權未確認不得新增或擴大公開分發。
- 變更前核對 Git HEAD、schema、CSP 及 wrangler 設定；保留 D1 綁定和既有 Secrets。不得擅自部署或刪除正式資料。
- 回歸測試及正式環境驗收分開記錄，更新 CHANGELOG、TODO、TEST_REPORT。不得將模擬測試標為正式通過。
