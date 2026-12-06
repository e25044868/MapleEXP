# MapleEXP v2.30.1 — Admin Authentication Hotfix

Base: v2.30 RC, expected Git main commit f7d2f82 (reported by owner). The patch was built from the retained v2.30 ZIP, not a freshly fetched GitHub checkout. The deployment script refuses other HEADs or a dirty worktree.

- Access remains mandatory; no bypass, cookie fallback, or client-side elevation.
- Verify configured issuer, audience, email, time, RS256 signature, key ID and optional application-token type. Normalize only surrounding whitespace on configured values.
- Fixed HTTPS JWKS endpoint, no redirect, 5-second AbortController timeout, five-minute public-key cache. Invalid or unavailable keys fail closed.
- Unauthenticated admin HTML gets a no-store HTTP 403 page with logout, retry and home links. No automatic redirect loop. API keeps JSON HTTP 403 and adds a correlation reference.
- Diagnostic console warnings contain only event, random reference, fixed reason code. Cloudflare's platform log metadata is separate; do not share unredacted platform logs.
- No new database tables, secrets, or changes to Access, D1, Turnstile, Analytics, player authentication or calculator logic.

## Deployment (Windows PowerShell)
Run Deploy-v2301.ps1 from this extracted ZIP. It checks the baseline, copies only explicit patch files, runs eight Node.js tests (Node 22+ with node:sqlite), updates CHANGELOG, commits and pushes main. No D1 migration, no secret changes. If a test fails, it stops before committing; inspect the working tree before retrying. GitHub integration must deploy the new commit.

## Diagnosis after deployment
1. Confirm https://mapleexp.code-eng-541.workers.dev/api/status returns version 2.30.1.
2. Run `npx wrangler tail mapleexp --format pretty` in a separate PowerShell terminal, then open /admin/ in your browser and reproduce once. Press Ctrl+C after receiving the event. Look for `admin_auth_denied` with the page's correlation reference and fixed `code`. Share only the code and reference, not full request metadata or headers.
3. If successful, verify admin identity and protected operations; test unauthenticated access in a separate browser session. If failure persists, the exact production error still needs diagnosis.

Codes: CONFIG_MISSING, CONFIG_FORMAT, JWT_MISSING, JWT_FORMAT, JWT_ALGORITHM, ISSUER_MISMATCH, AUD_MISMATCH, TOKEN_EXPIRED, TOKEN_NOT_YET_VALID, EMAIL_MISMATCH, TOKEN_TYPE, JWKS_HTTP, JWKS_FORMAT, JWKS_FETCH, JWKS_TIMEOUT, JWKS_KEY, KEY_IMPORT, SIGNATURE_INVALID, VERIFY_INTERNAL.

Existing BAT may be kept. Reauthentication is a two-step logout and reopen flow, not a bypass.

## Validation
All seven retained Node.js regression programs passed on Node 22.16.0, plus new admin-auth-v2301.test.mjs. New tests include mocked network failures/timeouts, valid signed tokens, invalid issuer/audience/email/type/expiry/algorithm/signature, cached keys, protected HTML/API and redacted correlation logs. Actual Cloudflare runtime, Access cookies, browser rendering, GitHub integration, PowerShell script execution, and production root cause remain unverified. No production deployment performed. Other v3.0 release gates remain open.
