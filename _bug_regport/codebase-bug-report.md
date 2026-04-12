# SnapSell Codebase Bug Review

Date: 2026-04-09 (UTC)

## Scope
Quick static review of server/client code + lint run.

---

## 1) ESLint hard failures block CI/build hygiene
**Area:** Frontend
**Severity:** High

### Evidence
`npm run lint --prefix client` fails with 4 errors:
- `client/src/pages/admin/OverviewPage.jsx`: `Icon` imported but unused.
- `client/src/pages/dashboard/OverviewPage.jsx`: `Icon` imported but unused.
- `client/src/pages/dashboard/EditListingPage.jsx`: `setImages(...)` called directly in effect (`react-hooks/set-state-in-effect`).
- `client/src/pages/dashboard/ProfilePage.jsx`: `setProfileImage(...)` called directly in effect (`react-hooks/set-state-in-effect`).

### Why this is a bug risk
- Any CI pipeline enforcing lint will fail.
- The effect-driven state writes can cause avoidable rerender loops/perf regressions and future compiler incompatibilities.

### Suggested fix
- Remove unused `Icon` imports.
- Replace direct `setState` in effects with derived state patterns, initial form defaulting, or guarded updates.

---

## 2) Potential wrong `.env` lookup path in server bootstrap
**Area:** Backend
**Severity:** High

### Evidence
`server/server.js` loads dotenv using:
```js
require("dotenv").config({ path: path.join(__dirname, ".env") });
```
This resolves to `server/.env`, while most setups keep `.env` at repository root.

### Why this is a bug risk
- App can fail startup in non-local environments if env vars exist only at root `.env`/platform env.
- Conflicts with project convention that secrets should live in `.env` at root.

### Suggested fix
- Prefer default dotenv load (`dotenv.config()`) or support both root and server-specific fallback paths.

---

## 3) Password reset URL may break in multi-origin deployments
**Area:** Backend Auth
**Severity:** Medium

### Evidence
`server/services/auth.service.js` builds reset link from only `env.CLIENT_URL`:
```js
const resetUrl = `${env.CLIENT_URL}/reset-password/${resetToken}`;
```
But env schema supports `CLIENT_URLS` too.

### Why this is a bug risk
- In environments with multiple frontends (staging/admin/custom domain), users may receive reset links to the wrong domain.

### Suggested fix
- Add explicit reset URL base env (`PASSWORD_RESET_CLIENT_URL`) or origin-selection logic.

---

## 4) CORS rejection mode can be hard to debug and behave inconsistently
**Area:** Backend CORS
**Severity:** Medium

### Evidence
`server/app.js` CORS origin callback returns `callback(null, false)` for blocked origins.

### Why this is a bug risk
- Requests may fail silently from browser perspective with non-obvious diagnostics.
- Teams may prefer explicit errors for observability and easier troubleshooting.

### Suggested fix
- Return a CORS error for disallowed origins (e.g., `callback(new Error("Not allowed by CORS"))`) and log origin.

---

## 5) Register API requires profile image object; registration hard-fails without upload
**Area:** Auth Validation/UX
**Severity:** Medium

### Evidence
`server/validators/auth.validators.js` requires:
```js
profileImage: imageSchema,
```
and `client/src/pages/RegisterPage.jsx` blocks submit if image missing.

### Why this is a bug risk
- Upload outages make account creation impossible.
- Strict dependency on image service harms conversion and reliability.

### Suggested fix
- Make profile image optional at API level, assign a default avatar server-side.

---

## 6) Public product detail endpoint does not restrict status
**Area:** Backend Products
**Severity:** Medium

### Evidence
`server/services/product.service.js` `getBySlug` queries only by slug; it does not filter `status: "active"`.

### Why this is a bug risk
- Archived/sold listings can still be directly accessed by URL even if list endpoints only show active items.
- Can violate product lifecycle expectations.

### Suggested fix
- If business rule requires only active visibility, include status filter or role-aware access check.

---

## 7) Root `npm test` script is placeholder and always fails
**Area:** Tooling
**Severity:** Low-Medium

### Evidence
Root `package.json` has:
```json
"test": "echo \"Error: no test specified\" && exit 1"
```

### Why this is a bug risk
- Any automated workflow invoking `npm test` fails immediately.
- Contradicts expected readiness for TDD/CI.

### Suggested fix
- Replace with real test orchestration scripts (backend Jest + frontend Vitest).

---

## 8) React Compiler compatibility warnings across password forms
**Area:** Frontend Forms
**Severity:** Low

### Evidence
Lint warnings in:
- `client/src/pages/RegisterPage.jsx`
- `client/src/pages/ResetPasswordPage.jsx`
- `client/src/pages/dashboard/PasswordPage.jsx`

All due to `watch(...)` usage in inline validators (`react-hooks/incompatible-library`).

### Why this is a bug risk
- Components may be skipped by compiler optimizations.
- Could lead to stale behavior if passed into memoized boundaries in future refactors.

### Suggested fix
- Switch to form-level schema validation or memo-safe cross-field validation patterns.

---

## Commands run
1. `rg --files`
2. `npm run lint --prefix client`
3. Targeted file inspection with `sed -n` for server/client modules.
