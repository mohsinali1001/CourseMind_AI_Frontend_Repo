# CourseMind AI — Stage F2: Full Profile and Delete Account

## Objective

Implement the complete user profile management functionality in CourseMind AI.

Currently, the profile modal only supports editing the user's name. The backend already supports additional profile fields and account deletion.

This stage must extend the existing profile experience to support:

1. Full name
2. Profile avatar URL
3. Academic program
4. Semester
5. Preferred language
6. Account deletion with secure confirmation

The implementation must integrate with the existing backend APIs and follow the supplied Stitch UI/UX designs.

**Important:** This is a frontend-only stage. Do not modify the Node backend, Python AI services, database schema, or SQL files.

---

## 1. Read Project Documentation First

Before implementation, inspect:

- `docs/00-rules.md`
- `docs/08-implementation-roadmap.md`, Stage F2
- `docs/04-stage-map.md`
- Existing profile implementation.
- Existing authentication context.
- Existing authentication service.
- Existing profile validation schemas.
- Existing Navbar implementation.
- Existing confirmation dialog component.
- Existing toast and notification patterns.

Inspect the supplied Stitch designs available in your workspace.

Use the existing designs as the implementation reference. Do not redesign the profile experience.

Follow the project's existing architecture, naming conventions, component structure, and API patterns.

Do not read the entire repository unnecessarily.

## 2. Strict Project Protection Rules

You may modify files inside the React frontend project only.

**Forbidden:**

- Modifying Node.js backend files.
- Modifying Python AI service files.
- Modifying database schema or SQL files.
- Changing backend routes or validation.
- Changing backend business logic.
- Installing new npm dependencies without asking.
- Implementing features belonging to later stages.
- Refactoring unrelated features.

You may inspect backend and SQL schema files in read-only mode when necessary to confirm the actual API contract.

If you discover a backend mismatch, document it in:

`docs/06-backend-issues.md`

Do not fix backend issues yourself.

---

## 3. API Contract Verification

Before implementation, verify the existing backend behavior using its actual source code.

### A. Update Profile

Endpoint:

`PATCH /api/v1/auth/me`

Supported fields:

| Field | Validation / behavior |
|---|---|
| `full_name` | String, 2–150 characters |
| `avatar_url` | Valid URL, maximum 2048 characters, or null |
| `program` | String, 2–150 characters, or null |
| `semester` | String, 1–50 characters, or null |
| `preferred_language` | String, 2–30 characters; never null |

At least one field must be provided.

Important:

- Send only fields that have actually changed.
- Do not send unchanged fields.
- Send `null` when clearing `avatar_url`, `program`, or `semester`.
- Never send `null` for `preferred_language`.
- Do not send undocumented fields.
- Follow the existing Axios service and response-envelope conventions.

### B. Delete Account

Endpoint:

`DELETE /api/v1/auth/me`

Expected behavior:

- Deletes the user's account through the existing backend functionality.
- On success, the frontend must clear the user's session and navigate to the landing page.
- On a `503` response, display the backend message and keep the user signed in.

Do not assume the backend deletion behavior beyond what its implementation confirms.

If the actual backend contract differs from this roadmap, follow the backend implementation and document the discrepancy.

---

## 4. Profile Implementation

Modify:

`features/auth/components/UserProfileModal.jsx`

Extend the existing profile modal rather than creating an unrelated profile management screen.

### Required profile fields

**A. Full Name**

- Editable text input.
- Follow existing validation.
- Display field-level errors.

**B. Avatar URL**

- Text input for an avatar image URL.
- Display a small image preview when a valid URL is supplied.
- If the image fails to load, fall back to the user's initials.
- Allow the user to clear the avatar.
- Send `avatar_url: null` when the existing avatar is removed.

Important: The backend does not provide an avatar file-upload endpoint. Do not implement file uploads or introduce a new storage workflow.

**C. Academic Program**

- Editable text input.
- Optional field.
- Allow the user to clear the field.
- Send `program: null` when cleared.

**D. Semester**

- Editable input following the existing backend contract.
- Optional field.
- Allow the user to clear the field.
- Send `semester: null` when cleared.

Do not invent a fixed semester range if the backend accepts a string.

**E. Preferred Language**

- Add a language selector.
- Inspect the SQL schema and existing profile data to determine the default language and its exact code format.
- Use the same code format as the existing `profiles.preferred_language` default.
- Never send null.
- Preserve the current language when the user does not change it.

Do not invent unsupported language codes.

### Profile form behavior

- Populate all fields using the current authenticated user's profile data.
- Maintain the existing modal behavior.
- Display loading and saving states.
- Display field-level validation errors.
- Display a success toast after a successful update.
- Refresh the authenticated user's profile data after saving.
- Ensure changes remain visible after a page reload.
- Do not close the modal if the update fails.
- Prevent duplicate submissions while the request is running.

---

## 5. Profile Validation

Modify:

`features/auth/schemas.js`

Extend the existing profile validation schema.

Requirements:

- `full_name`: 2–150 characters.
- `avatar_url`: valid URL or null, maximum 2048 characters.
- `program`: 2–150 characters or null.
- `semester`: 1–50 characters or null.
- `preferred_language`: 2–30 characters and never null.

Follow the backend validation contract.

Ensure optional and nullable fields behave correctly.

Do not break the existing registration, login, or F1 password recovery schemas.

---

## 6. Profile Update Hook and Service

Modify:

`features/auth/hooks/useUpdateProfile.js`

Modify:

`features/auth/services/auth.service.js`

Requirements:

- Reuse the existing profile update service function if available.
- Do not create duplicate API functions.
- Use the existing TanStack Query mutation conventions.
- Send only changed fields.
- Preserve null values when clearing supported optional fields.
- Never send null for `preferred_language`.
- Invalidate or update the authenticated-user query/cache after a successful update.
- Ensure the Navbar and profile modal receive the updated user data.

Keep Axios calls inside service files.

Do not place direct API requests inside React components or hooks.

---

## 7. Navbar Avatar Integration

Modify:

`components/layout/Navbar.jsx`

Update the existing user profile display.

Requirements:

1. Show the user's avatar when `avatar_url` is available.
2. Show the user's initials when no avatar is available.
3. If the avatar URL is invalid or the image fails to load, fall back to initials.
4. Keep the existing Navbar layout and responsive behavior.
5. Ensure profile changes update the Navbar without requiring a manual page refresh.
6. Reuse existing avatar components if available.

Do not introduce a new visual design for the Navbar.

---

## 8. Authentication Context and Session Clearing

Inspect:

`contexts/AuthContext.jsx`

Determine whether a reliable session-clearing function already exists.

If it does, reuse it.

If it does not, implement a clear session path that safely:

- Clears authenticated user state.
- Clears authentication tokens using the existing authentication architecture.
- Clears relevant authenticated query cache.
- Prevents stale authenticated data from remaining visible.
- Updates the application authentication state immediately.

Do not introduce a second authentication state management system.

Do not break existing login, logout, refresh-token, or guest-route behavior.

---

## 9. Account Deletion

Create:

`features/auth/hooks/useDeleteAccount.js`

Create:

`features/auth/components/DeleteAccountSection.jsx`

Integrate the new section into:

`features/auth/components/UserProfileModal.jsx`

### A. Danger Zone

Add an account deletion section with a clear warning.

Explain that deleting the account is a destructive action.

Use the existing project design system and supplied Stitch design.

### B. Confirmation Dialog

Use the existing `ConfirmDialog` component.

The deletion flow must require the user to type:

`DELETE`

Requirements:

- The confirmation input must match `DELETE` exactly.
- The final deletion button remains disabled until the correct text is entered.
- Show a loading state while deletion is running.
- Prevent duplicate deletion requests.
- Allow the user to cancel before confirming.

Do not create a second confirmation dialog if the existing component can support the required behavior.

### C. Successful Deletion

After a successful backend response:

1. Clear the authenticated session.
2. Clear the relevant TanStack Query cache.
3. Ensure stale user data is not displayed.
4. Navigate to the landing page.
5. Show an appropriate success toast.

Do not leave the user in an authenticated route after deletion.

### D. Failed Deletion

If the backend returns `503`:

- Display the actual backend message.
- Keep the user's account session intact.
- Do not clear authentication tokens.
- Do not redirect the user.
- Allow the user to retry later.

For other errors, use the existing centralized error-handling system.

Never show raw backend stack traces.

---

## 10. Loading, Error, Empty and Success States

Every relevant UI section must handle its states correctly.

### Profile modal

- Initial loading state when profile data is being fetched.
- Editable state when data is available.
- Saving state during profile updates.
- Field-level validation errors.
- Server/network error state.
- Success feedback after saving.

### Avatar

- Image loading.
- Image loaded.
- Missing avatar.
- Invalid image URL.
- Image load failure with initials fallback.

### Delete account

- Normal danger-zone state.
- Confirmation state.
- Invalid confirmation text.
- Deletion loading state.
- Successful deletion.
- Backend error state, including `503`.

Do not leave buttons or form controls in unusable states after an error.

---

## 11. Testing and Verification

Verify the following scenarios.

### Profile Update

- Update full name.
- Update avatar URL.
- Clear avatar URL.
- Update academic program.
- Clear academic program.
- Update semester.
- Clear semester.
- Change preferred language.
- Verify that unchanged fields are not included in the request.
- Verify that null values are sent only for supported nullable fields.
- Verify that preferred language is never null.
- Reload the page and verify that changes persist.

### Navbar

- User with an avatar sees the avatar.
- User without an avatar sees initials.
- Invalid avatar URL falls back to initials.
- Profile changes update the Navbar immediately.

### Account Deletion

- Open the deletion confirmation dialog.
- Enter incorrect confirmation text and verify that deletion remains disabled.
- Enter `DELETE` and verify that deletion becomes available.
- Cancel the operation and verify that the account remains active.
- Confirm deletion and verify that the session is cleared.
- Verify navigation to the landing page.
- Simulate a backend `503` response and verify that the account session remains intact.
- Verify that no stale authenticated information remains in the application.

Do not claim that a real account was deleted unless the operation was actually performed against the configured backend.

Use mocks or controlled test accounts for destructive testing.

---

## 12. Documentation Updates

Update the existing frontend documentation.

### A. Stage Map

Update:

`docs/04-stage-map.md`

Mark F2 completed only after implementation and verification.

Preserve all existing historical stage statuses.

### B. Progress Log

Update:

`docs/05-progress-log.md`

Add a Stage F2 entry containing:

- Implementation summary.
- Files created.
- Files modified.
- API endpoints integrated.
- Validation behavior.
- Account deletion behavior.
- Tests performed.
- Lint and build results.
- Remaining limitations.

Do not remove historical entries.

### C. Backend Issues

Update:

`docs/06-backend-issues.md`

Only add findings if an actual backend mismatch or missing functionality is discovered.

Do not mark unrelated issues resolved.

### D. Implementation Roadmap

Update:

`docs/08-implementation-roadmap.md`

Mark Stage F2 completed only after its acceptance criteria have been verified.

### E. Prompt Archive

Save this complete implementation prompt as:

`docs/prompts/stage-F2-prompt.md`

Follow the existing documentation structure. Do not create duplicate files if equivalent documentation already exists.

---

## 13. Final Quality Checks

Run the following commands from the frontend project directory:

```bash
npm run lint
npm run build
```

Compare the results with the previous stage's verification.

Fix issues introduced by F2.

Do not hide or silently fix unrelated existing failures.

Check the Git diff to ensure:

- Only frontend files were modified.
- No backend files were changed.
- No AI service files were changed.
- No SQL or schema files were changed.
- No unrelated features were modified.

---

## 14. Required Final Report

Provide a structured final report containing:

1. Stage status: Done / Partial / Blocked.
2. Frontend files created.
3. Frontend files modified.
4. Backend and SQL contract files inspected (read-only).
5. Profile fields implemented.
6. Profile update API integration.
7. Avatar and Navbar behavior.
8. Account deletion implementation.
9. Session-clearing behavior.
10. Tests performed and their results.
11. Initial and final lint/build results.
12. Documentation updated.
13. Anything not tested.
14. Remaining issues or blockers.

Clearly distinguish automated tests, mocked tests, and real backend verification.

**Important:**

- Implement Stage F2 only.
- Do not start F3 or any later stage.
- Do not modify the backend or database.
- Do not install new dependencies.
- Preserve all existing functionality, especially F1 password recovery.

**STOP after completing Stage F2.**
