# SnapSell Bug Fix Execution Plan

Date: 2026-04-09 (UTC)
Source bug report: `_bug_regport/codebase-bug-report.md`

## Goal
Resolve the 8 documented issues with production-ready fixes, test coverage, and CI-safe checks.

---

## Phase 0 — Baseline & branch hygiene

### Tasks
1. Run baseline checks and capture current failures:
   - `npm run lint --prefix client`
   - `npm test` (root)
2. Create issue tickets for each bug item with owner and priority.
3. Fix in small PRs grouped by domain (frontend, backend, tooling).

### Exit criteria
- All failures are reproducible and tracked.

---

## Phase 1 — Frontend lint/runtime fixes (High)

## 1.1 Remove unused imports
### Scope
- `client/src/pages/admin/OverviewPage.jsx`
- `client/src/pages/dashboard/OverviewPage.jsx`

### Actions
- Remove `Icon` imports not referenced.
- Re-run lint after edits.

### Tests
- `npm run lint --prefix client`

### Done when
- `no-unused-vars` errors are gone.

## 1.2 Replace effect-driven state sync patterns
### Scope
- `client/src/pages/dashboard/EditListingPage.jsx`
- `client/src/pages/dashboard/ProfilePage.jsx`

### Actions
- Refactor synchronous `setState` inside effects.
- Prefer one of:
  - Form default values + `reset` only when identity changes.
  - Derived UI state from query/user object.
  - Guarded setState with stable comparison to avoid cascading updates.

### Tests
- `npm run lint --prefix client`
- Manual UI smoke test for edit profile/edit listing pages.

### Done when
- `react-hooks/set-state-in-effect` errors are gone and behavior is unchanged.

## 1.3 Improve form validation compatibility
### Scope
- `client/src/pages/RegisterPage.jsx`
- `client/src/pages/ResetPasswordPage.jsx`
- `client/src/pages/dashboard/PasswordPage.jsx`

### Actions
- Replace inline `watch(...)` validators with schema-based validation (`zodResolver`) or memo-safe cross-field validation.
- Keep UX error messages unchanged.

### Tests
- `npm run lint --prefix client`
- Add/update Vitest form validation tests.

### Done when
- `react-hooks/incompatible-library` warnings are removed or intentionally accepted with documented rationale.

---

## Phase 2 — Backend reliability fixes (High/Medium)

## 2.1 Correct dotenv loading strategy
### Scope
- `server/server.js`

### Actions
- Change dotenv load to root-first strategy:
  - default `dotenv.config()` (root `.env`)
  - optional fallback for `server/.env` if needed.
- Ensure no secrets hardcoded.

### Tests
- Start server with root `.env` only.
- Start server with env vars injected from shell/CI.

### Done when
- Server boots consistently across local and deploy environments.

## 2.2 Password reset URL configurability
### Scope
- `server/config/env.js`
- `server/services/auth.service.js`

### Actions
- Add `PASSWORD_RESET_CLIENT_URL` env var.
- Use it as first choice for reset links; fallback to `CLIENT_URL`.
- Update `.env.example` (if present) and docs.

### Tests
- Unit test for `forgotPassword` URL generation (Jest).
- Manual verification of reset email link in dev.

### Done when
- Reset links are deterministic per environment.

## 2.3 CORS rejection observability
### Scope
- `server/app.js`

### Actions
- Return explicit CORS error for disallowed origins.
- Add lightweight structured logging for blocked origins (non-sensitive).

### Tests
- Integration test for allowed and denied origins.

### Done when
- Denied origins are diagnosable and policy behavior is stable.

## 2.4 Enforce public product visibility rules
### Scope
- `server/services/product.service.js`

### Actions
- Decide business rule:
  - Option A: public route returns only `status: active`.
  - Option B: allow sold visibility but block archived.
- Implement explicit filter in `getBySlug`.
- If needed, add seller/admin override path.

### Tests
- Jest tests for slug fetch behavior by status.

### Done when
- Product detail visibility matches documented product lifecycle policy.

## 2.5 Registration resilience without image dependency
### Scope
- `server/validators/auth.validators.js`
- `server/services/auth.service.js`
- `client/src/pages/RegisterPage.jsx`

### Actions
- Make `profileImage` optional in API schema.
- Assign default avatar server-side when missing.
- Update register UI to allow submit without image.

### Tests
- Backend test: register without `profileImage` succeeds.
- Frontend test: form submit path without image.

### Done when
- Users can register even when upload is unavailable.

---

## Phase 3 — Tooling & test pipeline hardening (Medium)

## 3.1 Replace placeholder root test script
### Scope
- `package.json` (root)

### Actions
- Set up root scripts:
  - `test:server` → Jest (server)
  - `test:client` → Vitest (client)
  - `test` → run both
- Add missing dev dependencies/config files if absent.

### Tests
- `npm test`
- `npm run test:server`
- `npm run test:client`

### Done when
- Root test command is CI-usable and exits 0 on healthy code.

## 3.2 CI gate updates
### Scope
- CI config (if present)

### Actions
- Enforce lint + tests for PR.
- Optional: add `--max-warnings=0` for lint once warnings are resolved.

### Done when
- Regressions are caught before merge.

---

## Delivery order (recommended)
1. Frontend lint errors (1.1, 1.2)
2. Backend `.env` + reset URL (2.1, 2.2)
3. Product visibility + registration resiliency (2.4, 2.5)
4. CORS observability (2.3)
5. Tooling/tests/CI (3.1, 3.2)
6. Remaining warnings (1.3)

---

## Definition of done (overall)
- `npm run lint --prefix client` passes.
- Root `npm test` passes and runs real suites.
- New/updated Jest + Vitest coverage for changed behavior.
- Bug report items are either fixed or downgraded with written rationale.
