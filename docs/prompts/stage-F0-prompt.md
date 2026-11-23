# CourseMind AI — Stage 01 (F0): Baseline Check, Documentation Refresh & Shared Helpers

You are working inside a shared workspace containing:

- React + Vite frontend
- Node.js + Express backend
- Python FastAPI AI services
- Database schema
- Project documentation and implementation roadmap

Your task is to implement **Stage F0: Baseline Check, Documentation Refresh and Shared Helpers**.

The authoritative implementation instructions are in the supplied `CourseMind AI Frontend Implementation Roadmap.docx`, Stage F0.

Read the existing frontend `docs/00-rules.md` before starting.

## 1. STRICT PROJECT PROTECTION RULES

The frontend is the ONLY codebase you may modify.

Absolutely forbidden:

- Modifying Node.js backend files.
- Modifying Python AI service files.
- Modifying database schema or SQL files.
- Changing API routes or backend validation.
- Changing backend business logic.
- Installing new npm dependencies.
- Restyling or modifying existing UI screens.
- Implementing features belonging to later stages.

You may inspect backend and AI service files in read-only mode if necessary.

If you discover a backend issue, document it in `docs/06-backend-issues.md`. Do not fix it.

All modifications must remain inside the frontend project directory.

## 2. INITIAL VERIFICATION

Before implementation:

1. Confirm the frontend repository location.
2. Read `docs/00-rules.md`.
3. Inspect the existing documentation structure.
4. Inspect the existing API client, error utilities and shared hooks.
5. Read the relevant implementation roadmap section.
6. Check the current Git status to avoid overwriting existing user changes.

Do not read the entire repository unnecessarily.

Run the following commands inside the frontend directory:

```bash
npm ci
npm run lint
npm run build
```

Record the initial results in your progress notes.

If an existing build error occurs, identify whether it is pre-existing or caused by your changes.

Fix only errors that break the build. Do not perform unrelated refactoring.

## 3. DOCUMENTATION REFRESH

### A. docs/06-backend-issues.md

Update the existing backend issues document.

The new roadmap supersedes outdated findings G2–G5.

Close G2–G5 where supported by the updated backend and AI service implementations.

Add the updated findings from Section 5 of the new implementation roadmap.

Important:
- Verify findings against actual backend code where necessary.
- Do not assume that an issue is fixed without evidence.
- Preserve useful historical information.
- Do not delete unrelated findings.
- Clearly distinguish resolved issues from current issues.

### B. docs/04-stage-map.md

Preserve the historical stages 0–10 and their existing completion statuses.

Add the new roadmap stages:

F1–F18

All must initially be marked:

`not started`

Use the existing documentation style.

Do not mark any future stage as completed.

### C. docs/08-implementation-roadmap.md

Ensure the new implementation roadmap is available inside the frontend documentation directory.

Use the supplied `CourseMind AI Frontend Implementation Roadmap.docx` as the source.

If this Markdown file already exists, preserve its existing content and reconcile it with the supplied authoritative roadmap.

Do not install a package merely to convert the document.

### D. docs/05-progress-log.md

Append a new entry:

Stage F0: Baseline Check, Documentation Refresh and Shared Helpers.

Include:
- Initial lint/build results.
- Final lint/build results.
- Files created.
- Files modified.
- Documentation updates.
- Verification details.
- Remaining issues.

Never delete historical progress entries.

## 4. CREATE AI ERROR UTILITIES

Create:

`src/utils/aiErrors.js`

Implement:

```js
getAiErrorMessage(error)
```

Required behavior:

**429 — Daily AI limit reached**

Return a friendly message explaining that the daily AI request limit has been reached and the student should try again later.

**503 — AI temporarily unavailable**

Return a friendly message explaining that the AI service is temporarily unavailable.

**AI_SERVICE_4xx**

Use the actual message from the backend response rather than replacing it with a generic message.

**Fallback**

Use the existing `getErrorMessage` utility.

Important:
- Inspect the existing error utility first.
- Reuse its conventions.
- Avoid duplicating error parsing logic.
- Handle missing response objects safely.
- Do not expose stack traces or internal implementation details.

## 5. CREATE AI QUOTA STORE

Create:

`src/services/aiQuota.js`

Requirements:

Implement a small subscribable store containing:

```js
remaining: number | null
```

It must support:
- Reading the current remaining quota.
- Updating the remaining quota.
- Subscribing to changes.
- Unsubscribing from changes.

Use a lightweight implementation without adding dependencies.

Create:

`src/hooks/useAiQuota.js`

Requirements:

- Use React's `useSyncExternalStore`.
- Subscribe to the shared quota store.
- Return the current remaining quota.
- Ensure proper subscription cleanup.
- Follow existing hook conventions.

Do not introduce a new context or global state library.

## 6. UPDATE API RESPONSE INTERCEPTOR

Modify:

`src/services/apiClient.js`

Add response interceptor behavior.

When a response contains:

`x-ai-requests-remaining`

Read its numeric value and update the shared AI quota store.

Requirements:

- Header lookup must be case-insensitive.
- Validate the value before updating the store.
- Ignore invalid or missing values.
- If the header is absent, do nothing.
- Do not interfere with existing response handling.
- Preserve existing authentication refresh behavior.
- Avoid circular imports.

The existing backend may not expose this header to the browser until the separately approved B2 stage is completed.

Therefore, the frontend must work normally when the header is unavailable.

Do not modify backend CORS configuration.

## 7. CREATE SHARED FORMATTING UTILITIES

Create:

`src/utils/formatMinutes.js`

Implement:

```js
formatMinutes(minutes)
```

Expected examples:

```text
30  -> 30 min
60  -> 1 h
90  -> 1 h 30 min
120 -> 2 h
```

Handle zero and invalid values safely and consistently.

Create:

`src/utils/formatPercent.js`

Implement:

```js
formatPercent(value)
```

Requirements:

- Format percentage values consistently.
- Handle decimal values.
- Handle zero correctly.
- Handle null and undefined safely.
- Do not silently produce NaN or Infinity.

Inspect existing formatting conventions before implementation.

## 8. CODE QUALITY REQUIREMENTS

- Use JavaScript, not TypeScript.
- Follow existing naming conventions.
- Use the existing `@` alias.
- Keep files small and readable.
- Avoid unnecessary abstractions.
- Do not duplicate existing utilities.
- Do not add dependencies.
- Do not modify any UI component or page.
- Do not implement quota UI in this stage.

## 9. FINAL VERIFICATION

Run:

```bash
npm run lint
npm run build
```

Compare the results with the initial baseline.

Verify:

- AI error utility handles all required cases.
- Quota store updates and notifies subscribers.
- `useAiQuota` correctly subscribes.
- API interceptor updates quota when the header exists.
- Missing headers do not break requests.
- Formatting utilities handle expected values.
- Existing authentication and API behavior remains unchanged.

## 10. REQUIRED FINAL REPORT

Provide a structured report:

1. Stage status: Done / Partial / Blocked.
2. Initial lint and build results.
3. Final lint and build results.
4. Files created.
5. Files modified.
6. Documentation updated.
7. Backend findings verified.
8. Tests performed.
9. Anything not tested.
10. Any remaining problems.

Update:
- `docs/04-stage-map.md`
- `docs/05-progress-log.md`
- `docs/06-backend-issues.md`

Save this implementation prompt in:

`docs/prompts/stage-F0-prompt.md`

Do not start Stage F1 or any other future stage.

**STOP after completing Stage F0.**
