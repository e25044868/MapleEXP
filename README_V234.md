# MapleEXP v2.34 — Query performance

Requires deployed v2.33 source and the verified `fetch_redirect_error` flag. This incremental package does not overwrite wrangler.jsonc, credentials, OCR files, or user data.

Run Deploy-v234.ps1 from an extracted package on Windows. Confirm YES to authorize additive remote D1 indexes and GitHub push; inspect Wrangler migration prompt. Node.js 22+ with node:sqlite is required. If tests fail, no migration or push is attempted. If migration fails, no push occurs; review the working tree before retrying. A successful migration can coexist with the older Worker. Do not reset/drop tables to retry.

## Local benchmark

SQLite in memory, 20,000 synthetic feedback and 20,000 synthetic accounts, deterministic timestamp ties; 101 timed executions after 10 warmups for each query, median milliseconds. Query projection is reduced for the feedback benchmark, not a full Worker latency test. Observed once: admin list 3.4591 → 0.0127 ms; public list 0.0186 → 0.0133 ms; accounts list 3.0873 → 0.0091 ms. Query plans no longer require temporary ORDER BY B-trees for these first-page queries. Counts and rows preserved; migration idempotent. Actual Cloudflare latency and rows_read are not measured. Re-run `node tests/performance-v234.test.mjs` for environment-specific numbers.

Indexes have additional storage and write costs. Full-text substring search, pending-first sort, aggregate counts, and deep OFFSET paging still have scan costs; no claim of solving these. No new tracking. Existing Analytics caching, page-based loading and OCR lazy loading retained unchanged; no new browser benchmark or production load test performed. All 11 Node test files passed locally. No live deployment, remote Git comparison or Windows script execution performed.

Official quota references: https://developers.cloudflare.com/d1/platform/pricing/ and https://developers.cloudflare.com/workers/platform/limits/ . Monitor actual account-wide read/write metrics after deployment. Avoid automated stress tests against production free tier.
