# v2.28.3 資料庫治理（未部署）
累積更新，支援 v2.27.3 至 v2.28.2。此階段僅交付，不執行部署。正式部署前仍需設定 Turnstile 金鑰（README_V2282.md）、選擇性 Analytics token（README_V2281.md）。
管理後台「資料庫治理」先唯讀預覽，之後由管理員確認單一類別清理，每次最多 500 筆。舊 events 保留至少 30 天，Session 與 quota 只清理到期資料。預覽與刪除條件使用 Unix 秒，固定預覽 cutoff；並發操作可能使實際刪除少於預覽。不得刪除 accounts、saved_records、feedback。舊版 scheduled handler 已改為 no-op；不變更既有 wrangler cron 設定，部署後可能仍觸發空執行。原本可僅憑訪客 UUID 刪除 events 的端點已停用，舊紀錄刪除需聯繫管理員。未實作自動清理或備份還原 UI。刪除為不可直接撤銷操作，正式執行前請確認備份與保留政策。D1 讀寫及容量仍受平台限制，預覽 COUNT 也會消耗讀取額度，刪除不保證容量立即下降。
已執行六組 Node 22 mock API/SQLite 測試，含 JWT、跨站阻擋、批次上限、保護表、有效 Session 與 quota 保留、唯讀預覽。未驗證正式 D1、PowerShell 或瀏覽器。測試用 migrations 是既有 schema 副本，部署腳本不複製或執行 migration。
