# Stage F1 — Password Recovery (Frontend + Required Backend Integration)

## Objective

Implement the complete password recovery functionality in CourseMind AI, including:

1. Forgot Password page.
2. Reset Password page.
3. Frontend integration with the Node.js backend.
4. Required backend implementation or fixes for password recovery.
5. End-to-end verification of the complete password reset flow.

This stage has **temporary, explicitly authorized access to both the frontend and Node.js backend**. Backend changes are permitted only when required to make the password recovery functionality work correctly.

---

## 1. Read Project Documentation First

Before making changes, inspect:

- `docs/00-rules.md`
- `docs/08-implementation-roadmap.md`
- Existing authentication implementation.
- Existing frontend API services and error handling.
- Existing backend authentication module.
- Existing API response conventions.
- Existing validation, rate-limiting, and testing patterns.
- Supplied Stitch UI/UX designs available in your workspace.

Understand the existing architecture before implementing anything.

Use the supplied designs as the implementation reference. Do not redesign the screens or introduce a different visual direction.

Follow the existing project structure, naming conventions, coding patterns, and UI components.

## 2. Backend Access — Explicitly Authorized for This Stage

You are authorized to inspect and modify the **Node.js/Express backend** only for functionality directly required by password recovery.

The objective is to ensure these two endpoints work correctly:

### A. Forgot Password

`POST /api/v1/auth/forgot-password`

Request:

```json
{
  "email": "student@example.com"
}
```

Expected behavior:

- Validate the email.
- Trigger the Supabase password recovery email.
- Use the configured frontend reset-password redirect URL.
- Always return the same generic success response, regardless of whether the email belongs to an existing account.
- Never disclose whether an account exists.
- Respect the existing authentication rate limiter.
- Return appropriate rate-limit errors.

Generic success response:

```json
{
  "message": "If an account exists with this email, a password reset link has been sent."
}
```

### B. Reset Password

`POST /api/v1/auth/reset-password`

Request:

```json
{
  "token_hash": "RECOVERY_TOKEN_HASH",
  "password": "NewPassword123"
}
```

Expected behavior:

- Validate `token_hash`.
- Validate password requirements:
  - Minimum 8 characters.
  - Maximum 72 characters.
  - At least one letter.
  - At least one number.
- Verify the recovery token using the existing Supabase authentication integration.
- Update the user's password.
- Reject expired, invalid, or already-used recovery tokens.
- Reject suspended accounts according to the existing project authentication rules.
- Return consistent API responses using the project's existing response format.

Expected success message:

`Password updated. Please log in with your new password.`

Expected error handling:

| Status | Error | Meaning |
|---|---|---|
| 400 | VALIDATION_ERROR | Invalid input, weak password, or same password |
| 401 | INVALID_TOKEN | Invalid, expired, or already-used recovery token |
| 403 | ACCOUNT_SUSPENDED | Account is suspended |
| 429 | RATE_LIMIT_EXCEEDED | Rate limit exceeded |

### Backend files to inspect

Inspect the existing implementation first. Modify or create only the files required.

Potentially relevant files include:

- `src/modules/auth/auth.validation.js`
- `src/modules/auth/auth.service.js`
- `src/modules/auth/auth.controller.js`
- `src/modules/auth/auth.routes.js`
- `src/config/env.js`
- `.env.example`
- `tests/integration/auth.test.js`

These are reference locations, not instructions to overwrite existing files.

### Backend implementation rules

1. Reuse the existing Supabase client and authentication architecture.
2. Do not create a second authentication system.
3. Do not bypass existing middleware, validation, or security rules.
4. Use the existing error-handling and response-envelope conventions.
5. Keep the forgot-password response generic to prevent email enumeration.
6. Apply appropriate rate limiting.
7. Add or update integration tests for both endpoints.
8. Update `.env.example` if a new environment variable is required.
9. Never expose service-role keys or secrets to the frontend.
10. Do not change existing authentication behavior outside this feature.

If the existing backend already supports an endpoint correctly, do not unnecessarily rewrite it.

### Supabase configuration

Verify the password recovery email template in Supabase.

The reset email should use:

```text
{{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery
```

Ensure the frontend origin and redirect configuration are consistent with the existing environment setup.

If `PASSWORD_RESET_REDIRECT_URL` or another required configuration value is missing, implement it using the project's existing environment configuration pattern and document the required environment variable.

Do not hardcode production URLs or credentials.

---

## 3. Frontend Implementation

Create the following files:

```text
features/auth/
├── components/
│   ├── ForgotPasswordForm.jsx
│   └── ResetPasswordForm.jsx
├── hooks/
│   ├── useForgotPassword.js
│   └── useResetPassword.js
└── pages/
    ├── ForgotPasswordPage.jsx
    └── ResetPasswordPage.jsx
```

Follow the existing frontend architecture and reuse existing components wherever possible.

### A. Forgot Password Page

File:

`features/auth/pages/ForgotPasswordPage.jsx`

Requirements:

- Implement the supplied Stitch design.
- Include an email input.
- Include a submit button.
- Include appropriate loading and disabled states.
- Display field-level validation errors.
- Display a generic success panel after a successful request.
- Do not reveal whether the submitted email belongs to an existing account.
- Handle 429 rate-limit responses.
- Handle network and server errors.
- Provide a clear link back to Login.

Generic success message:

"If an account exists with this email, a password reset link has been sent."

### B. Reset Password Page

File:

`features/auth/pages/ResetPasswordPage.jsx`

Requirements:

- Implement the supplied Stitch design.
- Read `token_hash` from the URL using `useSearchParams`.
- Read and validate the recovery token before allowing password submission.
- Remove the token from the browser URL immediately after safely capturing it, using the router's replace behavior.
- Keep the token in component state only.
- Never store the recovery token in localStorage or sessionStorage.
- If the token is missing, show an invalid-link state.
- Provide a button to request a new reset link.
- Reuse the existing `PasswordInput` and `PasswordStrength` components.
- Include password confirmation.
- Validate that both passwords match.
- Display loading, success, and error states.
- After successful password reset, show a success toast and navigate to Login.
- Do not automatically log in the user.

### C. Authentication Components

Create:

- `ForgotPasswordForm.jsx`
- `ResetPasswordForm.jsx`

Use the existing form structure and reusable components.

Do not duplicate existing password validation or UI logic unnecessarily.

### D. Hooks

Create:

- `useForgotPassword.js`
- `useResetPassword.js`

Use the existing TanStack Query mutation patterns.

Ensure loading, success, and error states are handled consistently.

### E. Authentication Service

Modify:

`features/auth/services/auth.service.js`

Add:

- `forgotPassword(email)`
- `resetPassword(token_hash, password)`

Use the existing Axios client and API conventions.

Both requests must use:

`skipAuthRefresh: true`

These are public authentication operations and must not trigger authenticated token-refresh behavior.

### F. Validation Schemas

Modify:

`features/auth/schemas.js`

Add:

- Forgot-password email schema.
- Reset-password schema.
- Password confirmation matching validation.

Reuse the same password requirements as registration.

Ensure validation errors are displayed beside the relevant fields.

### G. Routes

Modify:

`constants/routes.js`

Add:

```js
FORGOT_PASSWORD: '/forgot-password',
RESET_PASSWORD: '/reset-password',
```

Modify:

`app/router.jsx`

Register both pages as guest routes using the existing route architecture.

### H. Login Form

Modify:

`LoginForm.jsx`

Add a functional Forgot Password link that navigates to:

`/forgot-password`

Preserve the existing login behavior and design.

---

## 4. Error Handling Requirements

Follow the existing centralized error-handling architecture.

| Scenario | Frontend behavior |
|---|---|
| Forgot-password request successful | Show generic success message |
| Invalid email | Show field-level validation |
| Rate limit exceeded | Show a clear rate-limit message |
| Network failure | Show a recoverable error message |
| Reset token missing | Show invalid-link state |
| Reset token expired | Show expired-link state |
| Reset token invalid | Show invalid-link state |
| Password too weak | Show field-level validation |
| Password confirmation mismatch | Show confirmation error |
| Same password rejected by backend | Display the backend validation message |
| Password updated | Show success toast and navigate to Login |

For `401 INVALID_TOKEN`, show an expired or invalid-link state with a button to request a new link.

For `400 VALIDATION_ERROR`, map available backend validation details to the appropriate form fields.

Do not expose raw stack traces or internal backend errors to users.

---

## 5. UI/UX Implementation Rules

- Use the supplied Stitch designs as the source of truth.
- Inspect all relevant design screens and their states before implementation.
- Match layout, spacing, typography, colors, buttons, forms, and responsive behavior.
- Reuse the existing design system and components.
- Maintain consistency with the existing Login and Signup pages.
- Support desktop, tablet, and mobile layouts.
- Include loading, success, validation, invalid-link, and expired-link states.
- Do not introduce unnecessary animations, gradients, or visual effects.
- Do not create a new design system.

The goal is to implement the provided designs accurately, not to redesign them.

---

## 6. Testing and End-to-End Verification

### Backend verification

- Test forgot-password request with a valid email.
- Test forgot-password request with an unknown email.
- Verify both responses use the same generic message.
- Test invalid email input.
- Test rate limiting.
- Test valid reset token.
- Test invalid reset token.
- Test expired or reused reset token.
- Test weak password.
- Test same password if supported by the existing authentication logic.
- Test suspended-account behavior.
- Verify that the password is actually updated in Supabase.

### Frontend verification

- Navigate from Login to Forgot Password.
- Submit an email.
- Verify success and error states.
- Open the reset link.
- Verify that the token is captured and removed from the URL.
- Submit mismatched passwords.
- Submit a weak password.
- Submit a valid new password.
- Verify success toast and navigation to Login.
- Log in using the new password.
- Verify that the old password no longer works.

Do not claim end-to-end verification if the required Supabase credentials, email delivery, or environment configuration are unavailable. Clearly distinguish automated tests from manual tests that still require external configuration.

---

## 7. Documentation Updates

Update the existing documentation in the frontend `docs/` directory.

At minimum:

1. Update the implementation roadmap to mark F1 completed only after verification.
2. Update the project progress log.
3. Document any backend changes made specifically for F1.
4. Document any new environment variables and configuration requirements.
5. Record test results and any remaining external setup requirements.
6. Save this implementation prompt as:

`docs/prompts/stage-F1-prompt.md`

Follow the existing documentation structure. Do not create duplicate documentation files if equivalent files already exist.

---

## 8. Strict Scope Restrictions

This prompt grants temporary backend access for F1 only.

You may modify:

- Frontend files required for F1.
- Node.js backend files required for password recovery.
- Backend integration tests required for password recovery.
- Relevant environment examples and documentation.

You must not modify:

- AI services / FastAPI implementation.
- Database schema or migrations.
- Course management functionality.
- Practice, chat, study plans, insights, or admin functionality.
- Unrelated authentication features.
- Other roadmap stages.
- Existing API contracts unrelated to password recovery.

Do not refactor unrelated code.

Do not silently change the API response format or authentication architecture.

If a database or AI-service change appears necessary, stop and report the exact dependency instead of making that change.

---

## 9. Final Quality Checks

Run the appropriate checks from the frontend and backend project directories.

Frontend:

```bash
npm run lint
npm run build
```

Backend:

- Run the relevant integration tests.
- Run the existing backend lint or test scripts where available.
- Verify that the application starts successfully.

Fix issues introduced by your changes.

Do not hide existing unrelated failures. Report them separately.

---

## 10. Final Report

When implementation is complete, provide a structured report containing:

1. Frontend files created.
2. Frontend files modified.
3. Backend files created or modified.
4. Backend functionality implemented or fixed.
5. API endpoints verified.
6. Environment variables or Supabase configuration required.
7. Tests executed and their results.
8. Manual verification still required.
9. Documentation updated.
10. Any remaining limitations or blockers.

Clearly state whether the complete password recovery flow works end to end.

**Important:** Do not proceed to Stage F2 or any other roadmap stage. Complete and verify F1 only.
