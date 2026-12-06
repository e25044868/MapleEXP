# MapleEXP Changelog

## v2.34 — Query performance

- Add three additive indexes via 0003_performance.sql for deterministic feedback and account list ordering.
- Remove redundant empty-search predicate on account listing.
- Preserve existing application behavior, security and OCR.
- Add reproducible SQLite performance test and document limitations.


## v2.32 — Stability & Security Hardening

- Atomic account recovery and session rotation; conditional session creation and deletion.
- Protect exact admin API root and successful admin HTML response headers.
- Ten local regression scripts, including deterministic race and rollback scenarios.
- No schema migration; preserve live Cloudflare compatibility configuration.



## v2.31 — Admin Console Redesign (RC)
- Separate overview, feedback, accounts, resources, governance and settings views.
- Server-side feedback pagination, search, filters, sorting and bounded batch operations.
- Read-only minimal account listing. Preserve Access, Turnstile and runtime compatibility flag.
- Nine local API suites passed; browser and production acceptance pending.


## v2.30.1 — Admin Authentication Hotfix
- Separate fail-closed Access JWT validation; bounded JWKS fetch and fixed diagnostic codes.
- Protected HTML rejection page with logout/retry links; protected APIs still return HTTP 403.
- Correlation references and redacted diagnostic warnings; no database writes or new secrets.
- Eight local Node.js regression scripts passed; production authentication and remaining v3.0 release gates pending.


## v2.30 — Security and documentation release candidate
- 統一頁面及 API 版本，嚴格請求格式，Access JWKS/Turnstile 請求安全加強，帳號表單非同步模式修正。
- 更新工程文件、隱私政策、來源清冊、測試與發布門檻。
- 7 支本機 Node 測試通過；正式環境及授權待驗收，不是 v3.0。

## v2.29 — 2026-12-06

- OCR: conservative gray-row exclusion, uncertain status notice, job-specific normalization, pixel limit and single-scan guard.
- Retry resource-stage failures; retain lazy initialization and shared model session. Dispose tensors after successful inference.
- Improve responsive scanner and numeric field display.
- Existing calculation formulas and backend unchanged from v2.28.3.
- Local browser fixture: online levels 97/106/116, gray row excluded, totals 241/244/244. CSP bypass in isolated harness; production not tested.

## v2.28.3 · 2026-12-06
- 管理員唯讀清理預覽、單類別確認及每次最多 500 筆清理。
- 只允許 30 天以上舊 LOG、過期 Session 與 quota；停用 scheduled 自動刪除及舊版未充分驗證的訪客 LOG 刪除端點。
- 保留帳號、玩家儲存資料、全部留言；不新增 schema，不改 Secrets。
- 累積包含 v2.28 至 v2.28.2；正式驗收待完成。

## v2.28.2 · 2026-12-06
- 留言與註冊新增按需載入 Cloudflare Turnstile；後端 Siteverify 驗證 action、hostname、時間及 token 長度。
- 缺少設定、驗證失敗或服務故障時拒絕留言及註冊；保留既有限流、Access、帳號與本機計算功能。
- 不新增資料表、不儲存驗證 token、不新增個人 LOG；更新 CSP 及隱私說明。
- 累積包含 v2.28、v2.28.1；正式金鑰、瀏覽器與 Cloudflare 整合尚待驗收。

## v2.28.1 · 2026-12-06
- 管理後台新增唯讀 Cloudflare Analytics：MapleEXP Worker 請求、錯誤、D1 讀寫列數及帳戶統計。
- UTC 日額度參考、兩分鐘記憶體快取、分項錯誤處理；不把缺失資料當作零，不把請求當作訪客，不宣稱精確帳單餘額。
- 管理員 Access 保護、API Token 僅伺服器 Secret；未設定時安全降級，無資料庫 Migration 或個人追蹤。
- 可從 v2.27.3 或 v2.28 更新；真實 Cloudflare API、瀏覽器與 Web Analytics 訪客統計尚待驗收或後續整合。


## v2.28 · 2026-12-06
- 管理後台新增唯讀營運總覽：現存帳號、雲端隊伍／試算、留言、待處理、有效 Session 及舊版 LOG。
- 近 14 日新增帳號及留言（台灣時間；已刪除的資料不計入）。
- D1 查詢 metadata 提供容量；未回傳時顯示未知。Cloudflare 流量、帳戶額度需至官方 Dashboard 查看，未串接 Analytics API。
- 不新增追蹤、資料表或 Migration；保留既有管理員、玩家帳號、留言、經驗計算及 OCR。
- 本機 SQLite API 回歸測試；正式 Cloudflare Access 與 D1 metadata 仍待部署驗收。


## v2.27.3 — Admin Experience Update

- 公開留言板不顯示管理員入口；已在 /admin/ 通過伺服器身分驗證的瀏覽器，才會在「其他」看到管理開關。
- 本機僅記住裝置提示與顯示偏好，不保存 Access token；管理操作仍由既有 Worker 驗證 JWT。
- 切換或驗證失敗時清除管理員列表，重新載入公開留言。已標記的瀏覽器於焦點恢復及前景每 60 秒確認權限。
- 不修改資料庫、Secrets、計算公式或帳號 API。
- 本機 SQLite API 回歸及隔離 Chromium 模擬驗證通過；正式 Access cookie、CSP 及實際部署仍待驗收。


## v2.27.2 — Calculator layout cleanup

- Hide the redundant EXP summary; retain internal DOM nodes required by the existing engine.
- Move formula documentation into the More menu.
- Move Export to the lower left and save actions to the lower right of the party panel, with mobile wrapping.
- Preserve calculator, account, feedback, OCR, and Worker configuration.
- Browser regression: baseline, menu/dialog, local saves, record restore, feedback navigation and mobile layout passed in isolated environment. Live deployment and OCR not tested.


## v2.27.1 — Community & Admin Update (2026-12-05)
- New posts publish immediately after explicit public consent; existing hidden posts stay hidden.
- Nested developer replies, category filters, collapsed compose form, admin mode with reply/status/hide/restore/delete; protected backend and confirmation for permanent deletion.
- Admin dashboard also supports deletion. Existing Access secrets and D1 schema retained.
- Hide numeric spinner to fit three-digit levels; calculator and OCR logic unchanged.
- Local SQLite regression and signed JWT tests pass; production Access, browser and OCR acceptance still required.


## v2.27 — Navigation & Accounts Beta

- 桌面中央導覽、手機響應式版面、獨立留言與個人紀錄頁；右上登入／註冊。
- 選擇性免 Email 帳號、七天 Session、復原碼、登出、刪除帳號。
- 只在明確操作時儲存；登入可選本機或雲端。手動複製本機紀錄，不上傳角色名稱欄位、原始 CSV 或截圖。
- 新增 D1 migration 0002，保留既有資料與計算／OCR 程式。
- 測試版：SQLite 模擬 API 通過，瀏覽器隔離測試通過；Cloudflare 實際帳號／OCR／CSP 尚未完成驗收，未經獨立資安稽核，不宜先廣泛開放註冊。

## v2.26 — 2026-12-05
- 漢堡選單與側欄留言、隱私、本機紀錄。
- 主動儲存隊伍及試算，支援載入、刪除、JSON 匯入匯出。
- 停用自動個人事件及角色識別 API；保留舊紀錄清理及留言。
- 未取得原文的參考來源僅保留連結。
- 帳號與雲端同步尚未實作。

## v2.25 — 2026-12-05
- 選擇性匿名統計、D1 事件紀錄與本人 OCR 角色 HMAC 識別。
- 免帳密留言板、待審核、回覆及狀態管理、附帶無角色名稱試算設定。
- Cloudflare Access JWT 管理後台、近 30 天事件統計、CSV 匯出。
- 來源與隱私文件、保留期限、頻率限制、workers.dev 啟用設定。
- 本機 SQLite 模擬 API 及 Chromium 核心回歸通過；正式 D1、Access、cron、OCR 實測待驗證。


## v2.24 — 2026-12-05
- 新增 Cloudflare Workers Static Assets 部署設定，保留 GitHub Pages 相容路徑。
- 拆分 HTML、CSS、JavaScript、335 張怪物圖片及 OCR 資源，首頁不下載 OCR 模型。
- 保留 v2.23 計算規則、每位隊員經驗券互斥及 CSV。
- 單檔離線版仍保留完整資源；線上版自訂圖片只在本次工作階段生效，內嵌 HTML 匯出限離線版。
- Chromium 模擬 HTTPS 靜態資源供應測試通過：基準、經驗券、比例、CSV、OCR 初始化及合成文字辨識。實際 Cloudflare 部署、真實隊伍截圖與 2 倍券遊戲規則仍待驗證。


## v2.21 — 2026-12-05
- 個別隊員 1.5 倍券，預設全部關閉；純吸經驗仍為預測。
- 右上角參考資料彈窗；點版本號開啟更新紀錄。
- 新增 REF-001～003，保留 REF-004～005；詳見 REFERENCES.md。
- 比例模式支援個別移除，CSV 增加經驗券欄位。
- 原有內嵌資源保持不變。
- 本機發布候選版，完整測試延後，尚未部署。

## v2.20
- 合併兩個模式、新增全隊 1.5 倍券、記錄實測 239 → 315。
## v2.19
- 緊湊桌面配置、公式與 Export。
## v2.16–2.18
- 固定六槽及比例明細整合。
## v2.15
- PaddleOCR 單引擎。
## v2.12–2.14.2
- OCR 引擎研究與離線化。

較早版本日期與細項待逐版核對，不捏造日期。


