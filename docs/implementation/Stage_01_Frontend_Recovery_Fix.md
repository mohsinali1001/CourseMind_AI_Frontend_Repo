# Stage 01 – Frontend Supabase Password Recovery Fix

## 1. Root Cause Confirmed

Supabase's default password recovery email template redirects users to `/reset-password#access_token=...&refresh_token=...&expires_in=...&token_type=bearer&type=recovery` (or `#error=access_denied&error_code=otp_expired&error_description=...` on failure).

Previously, `src/features/auth/utils/recoveryLink.js` (`resolveResetLinkState`) classified any `/reset-password` URL without `?token_hash=` whose hash contained `access_token` or `type=recovery` as `mode: 'legacy_hash'`, causing `ResetPasswordPage.jsx` to display:

> **Old Reset Link Format** — *This reset link is an old format. Please request a new one.*

## 2. Existing Frontend Recovery Architecture

- **Route**: `/reset-password` inside `GuestRoute` (`src/app/router.jsx`).
- **Root Hash Guard**: `src/app/RootLayout.jsx` checks `isRecoveryHash(rawHash)` on non-reset routes (`location.pathname !== ROUTES.RESET_PASSWORD`) and redirects misplaced recovery hashes to `/forgot-password`.
- **Page**: `src/features/auth/pages/ResetPasswordPage.jsx` captures initial URL credentials in React state, strips query/hash tokens from the address bar, and switches between the reset form, expired/invalid screen, and success screen.
- **Form & Hook**: `src/features/auth/components/ResetPasswordForm.jsx` (React Hook Form + Zod `resetPasswordSchema` + `PasswordInput` + `PasswordStrength`) invokes `useResetPassword()` -> `authService.resetPassword(...)`.
- **API Client**: `src/services/apiClient.js` sends `POST /api/v1/auth/reset-password` with `{ skipAuthRefresh: true }`.

## 3. Files Modified

- `src/features/auth/utils/recoveryLink.js`
- `src/features/auth/pages/ResetPasswordPage.jsx`
- `src/features/auth/components/ResetPasswordForm.jsx`
- `src/features/auth/hooks/useResetPassword.js`
- `src/features/auth/services/auth.service.js`
- `tests/ResetPasswordPage.test.mjs`
- `docs/implementation/Stage_01_Frontend_Recovery_Fix.md`

## 4. Old and New Recovery-Link Formats

- **Format A (Custom Template / Token-Hash Query)**:
  `/reset-password?token_hash=TOKEN&type=recovery`
- **Format B (Supabase Default Email Template / Access-Token Hash)**:
  `/reset-password#access_token=TOKEN&refresh_token=TOKEN&type=recovery`
- **Supabase Error Redirects**:
  `/reset-password#error=access_denied&error_code=otp_expired&error_description=...`

## 5. Recovery Parser Behavior (`parseRecoveryLink`)

`parseRecoveryLink(search, hash)` in `src/features/auth/utils/recoveryLink.js` uses `URLSearchParams` on both `search` and `hash` and returns:

```js
{
    mode: 'token_hash' | 'access_token' | 'expired' | 'unsupported',
    tokenHash: string | null,
    accessToken: string | null,
    refreshToken: string | null,
    error: { code: string | null, error: string | null, description: string | null } | null,
}
```

Classification rules:
1. Any `error` or `error_code` parameter (`otp_expired`, `access_denied`, etc.) -> `mode: 'expired'`.
2. Non-empty `token_hash` (or legacy `token`) query parameter with `type === 'recovery'` or omitted `type` -> `mode: 'token_hash'`.
3. Non-empty `access_token` hash parameter **with** `type === 'recovery'` -> `mode: 'access_token'` (also extracts `refreshToken`).
4. Missing tokens, `access_token` without `type=recovery`, PKCE `?code=` parameters, non-recovery `type`, or malformed inputs -> `mode: 'unsupported'`.

`isRecoveryHash(hash)` only returns `true` for hashes containing `type=recovery`, `error_code=otp_expired`, or `error=access_denied` with error metadata, so unrelated hashes or non-recovery `access_token` fragments are not misclassified.

## 6. API Payload Contract (`POST /auth/reset-password`)

`authService.resetPassword` sends only the credential captured for the active flow:

- **Token-hash format**:
  ```json
  { "token_hash": "...", "password": "..." }
  ```
- **Access-token format**:
  ```json
  { "access_token": "...", "password": "..." }
  ```

## 7. PKCE Investigation Findings

- The frontend repository does **not** install or initialize `@supabase/supabase-js` (`package.json`). All authentication is proxied through the Node.js/Express backend.
- In the backend (`src/config/supabase.js`), `createAnonClient()` initializes `@supabase/supabase-js` with default `flowType` (**implicit**), `autoRefreshToken: false`, `persistSession: false`, and `detectSessionInUrl: false`.
- `forgotPassword` calls `resetPasswordForEmail(email, { redirectTo })` from the backend without a client-side PKCE `code_verifier`.
- Therefore, PKCE (`?code=`) is **not** used. `?code=` is intentionally NOT treated as an `access_token` and classifies as `unsupported`. Supporting PKCE in the future would require architectural changes to generate/store the `code_verifier` and exchange the code via Supabase Auth.

## 8. Security Considerations

- **In-memory only**: Recovery credentials (`tokenHash`, `accessToken`, `refreshToken`) are captured once in React `useState` and are never written to `localStorage`, `sessionStorage`, Redux, `console`, or analytics.
- **Immediate URL scrubbing**: `ResetPasswordPage.jsx` clears `window.location.hash` via `window.history.replaceState(...)` and strips `token_hash`, `token`, `type`, `error`, `error_code`, and `error_description` via `setSearchParams(..., { replace: true })` right after initial state capture.
- **Error hygiene**: Token values are never included in UI error messages, and password reset API calls include `{ skipAuthRefresh: true }`.

## 9. Tests Executed & Results

Executed in `frontend`:
- `node --test tests/ResetPasswordPage.test.mjs` — **12/12 tests passed** across 3 suites (`parseRecoveryLink`, `ResetPasswordPage states`, `authService.resetPassword payloads`).
- `npm run lint` (`oxlint`) — **0 errors**.
- `npm run build` (`vite build`) — **succeeded**.

## 10. Remaining Backend Work (Stage 02)

Backend integration for Format B is **not yet implemented** (Stage 01 is frontend-only):
- `CourseMind_AI_Backend_Repo/src/modules/auth/auth.validation.js` (`resetPasswordSchema`) currently requires `token_hash` and rejects `{ access_token, password }`.
- `CourseMind_AI_Backend_Repo/src/modules/auth/auth.service.js` (`resetPassword`) currently only verifies via `verifyOtp({ token_hash, type: 'recovery' })` and does not yet validate `access_token` (e.g., verifying the recovery user session/JWT with Supabase before updating the password).
