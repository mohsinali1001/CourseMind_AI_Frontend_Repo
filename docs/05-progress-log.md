# Progress log (append only)

Newest entry at the bottom. Never delete old entries. Copy the template for each session.

## Template

```
## Stage X (part, if split): <name>   date: YYYY-MM-DD
Status: done | partial | blocked
Files created:
Files changed:
What works (tested how):
What was not finished and why:
Decisions and API for later stages (shared components, hook names, route helpers, query keys):
Differences from the spec or backend (also copied to 06-backend-issues.md):
Lint and build result:
```

---

## Entries

## Stage 0: Docs scaffold, frontend audit, contract verification, design token gaps   date: 2026-11-20
Status: done
Files created:
  docs/07-frontend-audit.md
  src/styles/_status.scss
Files changed:
  src/styles/main.scss           – added @import 'status' at the end
  docs/06-backend-issues.md      – added full Appendix A route verification and new findings
  docs/04-stage-map.md           – ticked Stage 0 done
  docs/05-progress-log.md        – this entry
What works (tested how):
  npm run lint → 0 errors, 3 pre-existing warnings (not caused by Stage 0).
  npm run build → success, 644 modules transformed, all chunks emit correctly.
  Existing screens unchanged (no JSX or existing SCSS modified).
What was not finished and why:
  Nothing omitted. All four stage-00 tasks completed.
Decisions and API for later stages (shared components, hook names, route helpers, query keys):
  - COURSE_QUERY_KEYS factory is in useCourses.js; import and extend for every course-scoped feature.
  - unwrap / unwrapList helpers live in apiClient.js — use in all services.
  - getErrorMessage / getErrorCode / getFieldErrors are the standard error helpers; request_id must be accessed directly as error?.response?.data?.error?.request_id.
  - Use .cm-skeleton for loading placeholders, .cm-ai-panel for AI synthesis cards, .cm-ai-chip for AI-origin badges, .cm-citation-pill for chat sources.
  - Stage 1 must add exam_date to courseFormSchema and sanitizeCoursePayload in features/courses/schemas.js.
  - Stage 1 must resolve G9: sidebar study tool links are global; decide on course-scoped paths.
Differences from the spec or backend (also copied to 06-backend-issues.md):
  - POST /courses/:id/ai/chat NOT routed — D-01 confirmed.
  - ai.client.js default timeout 20 s (AI_TIMEOUT_MS), not 60 s — G7 confirmed.
  - G10 resolved: startPracticeSchema and questionListSchema match spec exactly.
  - courses/schemas.js missing exam_date — G8 confirmed, add in Stage 1.
  - auth updateProfileSchema has at-least-one-field refine; frontend must guard empty submit.
  - ai.client.js maps ALL non-OK AI responses to 503 — G2 confirmed.
Lint and build result:
  Lint: 0 errors, 3 warnings (pre-existing). Build: ✓ 644 modules, 5.01 s.
