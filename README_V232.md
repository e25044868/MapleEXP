# MapleEXP v2.32 — Stability & Security Hardening

Incremental update from v2.31. No database migration, secret rotation, Cloudflare Access reconfiguration, or changes to calculator/OCR logic. Preserve the live wrangler.jsonc and its fetch_redirect_error compatibility flag.

## Changes
- Session issuance uses a conditional INSERT guarded by the current account verifier.
- Recovery revokes old sessions, creates a new session, and rotates credentials in one D1 batch transaction. Each mutation is guarded by the original recovery verifier.
- Account deletion uses a transaction guarded by the current password verifier.
- Exact /api/admin path is included in the admin gate. Successful admin page responses explicitly deny framing and caching.
- Update obsolete v2.25 API test fixtures to reflect current Turnstile and disabled LOG endpoints.

## Local tests
10 Node.js test programs passed using SQLite mocks (Node 22.16.0). Deterministic recovery interleaving, stale login, stale deletion and injected transaction rollback passed. D1 transaction semantics: https://developers.cloudflare.com/d1/worker-api/d1-database/#batch

## Deployment
Extract and run Deploy-v232.ps1. Script checks clean Git, v2.31, compatibility flag, runs all ten tests before commit/push. No database migration. Do not rotate existing secrets.

## Release gates still open
- No live repository comparison or actual D1 concurrency/load test in this run. Windows deployment script and production browser/OCR/CSP remain untested.
- Password-equivalent proof remains replayable if stolen; do not claim PAKE or anti-replay. Plan compatible migration to a standard stronger protocol separately.
- Third-party asset rights, full Git-history secret scan, dependency audit, browser UX and end-to-end account/Turnstile verification remain pending.
- Existing pagination uses OFFSET; deep-page/search scan costs remain to be measured.
- Recovery response loss after committed transaction can require support; do not retry automatically. Existing account rate limiting remains.
- No production files or data were changed.
