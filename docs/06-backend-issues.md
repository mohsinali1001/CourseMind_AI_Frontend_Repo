# Backend issues and verified differences

Reminder: the backend and AI service are READ ONLY. Anything listed here is reported to the developer, who decides whether and when to fix it by hand. The frontend always works around it.

## D-01 Chat route not registered (RESOLVED in Stage 6)

- Where: `src/modules/ai/ai.routes.js` in the Node backend.
- Status: RESOLVED in Stage 6. Imported `chatSchema` from `./ai.validation.js` and registered `router.post('/chat', validateRequest({ params: idParamSchema, body: chatSchema }), aiController.chat);`. Added focused unit test in `Backend/tests/unit/ai.chat.test.js`.
- Verified Contract: `POST /api/v1/courses/:id/ai/chat`, body `{ question: string (3-4000), session_id?: uuid | null }`. Strict schema rejects unexpected keys. Response: `{ success: true, data: { session_id, message_id, answer, insufficient_evidence, sources } }`. Verified with 93 passing unit tests in Node backend.

## Verified differences

Stage 0 and later stages add entries here when the real backend differs from `02-api-contract.md`.

Format: `[Stage N] endpoint: what the spec says / what the code does / what the frontend does`.

[Stage 0] POST /courses/:id/ai/chat: spec lists the endpoint / route is NOT registered in ai.routes.js
  — controller (aiController.chat) and schema (chatSchema in ai.validation.js) exist but no router.post('/chat', ...)
  — confirms D-01; frontend: build UI, show "chat service not enabled" on 404.

[Stage 0] ai.client.js timeout: spec says 60 s for Gemini-backed calls / backend uses AbortSignal.timeout(env.ai.timeoutMs)
  default is AI_TIMEOUT_MS env var, default 20 s — same as the Axios client timeout.
  The backend does NOT give AI calls more time by default. Confirms G7.
  Frontend: use a 60 s per-request Axios timeout on chat and generate calls.

[Stage 0] POST /courses/:id/ai/practice/sessions — spec says body { topic_id?, question_ids[1-50] unique }
  / code (startPracticeSchema): topic_id uuid optional, question_ids array of uuid min 1 max 50 with uniqueness refine.
  Matches spec. G10 is RESOLVED — schema is strict and shape is confirmed.

[Stage 0] POST /courses/:id/ai/practice/questions — spec says body { topic_id?, limit 1-100 }
  / code (questionListSchema): topic_id uuid optional, limit 1-100 default 20. Matches spec. G10 confirmed resolved.

[Stage 0] All Appendix A endpoints — routing verified:
  GET  /health                                          ✓ routes/index.js
  POST /auth/register                                   ✓ auth.routes.js
  POST /auth/login                                      ✓ auth.routes.js
  POST /auth/refresh                                    ✓ auth.routes.js
  POST /auth/logout                                     ✓ auth.routes.js
  GET  /auth/me                                         ✓ auth.routes.js
  PATCH /auth/me                                        ✓ auth.routes.js
  GET  /courses                                         ✓ course.routes.js
  POST /courses                                         ✓ course.routes.js
  GET  /courses/:id                                     ✓ course.routes.js
  PATCH /courses/:id                                    ✓ course.routes.js
  DELETE /courses/:id                                   ✓ course.routes.js
  GET  /admin/stats                                     ✓ admin.routes.js
  GET  /admin/users                                     ✓ admin.routes.js
  GET  /admin/courses                                   ✓ admin.routes.js
  POST /courses/:courseId/documents                     ✓ document.routes.js
  GET  /courses/:courseId/documents                     ✓ document.routes.js
  GET  /documents/:id                                   ✓ document.routes.js
  GET  /documents/:id/download                          ✓ document.routes.js
  POST /documents/:id/retry                             ✓ document.routes.js
  DELETE /documents/:id                                 ✓ document.routes.js
  GET  /courses/:courseId/topics                        ✓ topic.routes.js
  POST /courses/:courseId/topics                        ✓ topic.routes.js
  PATCH /topics/:id                                     ✓ topic.routes.js
  DELETE /topics/:id                                    ✓ topic.routes.js
  GET  /courses/:courseId/prerequisites                 ✓ topic.routes.js
  POST /courses/:courseId/prerequisites                 ✓ topic.routes.js
  DELETE /prerequisites/:id                             ✓ topic.routes.js
  GET  /courses/:courseId/past-questions                ✓ pastQuestion.routes.js
  POST /courses/:courseId/past-questions                ✓ pastQuestion.routes.js
  PATCH /past-questions/:id                             ✓ pastQuestion.routes.js
  DELETE /past-questions/:id                            ✓ pastQuestion.routes.js
  POST /past-questions/:id/topics                       ✓ pastQuestion.routes.js
  DELETE /past-questions/:id/topics/:topicId            ✓ pastQuestion.routes.js
  GET  /courses/:id/ai/topic-stats                      ✓ ai.routes.js
  POST /courses/:id/ai/chat                             ✗ MISSING — D-01 confirmed
  POST /courses/:id/ai/practice/generate                ✓ ai.routes.js
  POST /courses/:id/ai/practice/questions               ✓ ai.routes.js
  POST /courses/:id/ai/practice/sessions                ✓ ai.routes.js
  POST /courses/:id/ai/practice/sessions/:sessionId/attempts ✓ ai.routes.js
  POST /courses/:id/ai/agents/dashboard                 ✓ ai.routes.js
  POST /courses/:id/ai/agents/prerequisites/:topicId    ✓ ai.routes.js
  POST /courses/:id/ai/agents/syllabus/:topicId/subtree ✓ ai.routes.js
  POST /courses/:id/ai/agents/study-plan/generate       ✓ ai.routes.js
  POST /courses/:id/ai/agents/study-plan/current        ✓ ai.routes.js
  POST /courses/:id/ai/agents/study-plan/complete       ✓ ai.routes.js
  POST /courses/:id/ai/quiz-duel/start                  ✓ ai.routes.js
  POST /courses/:id/ai/quiz-duel/answer                 ✓ ai.routes.js

## New findings

Format: `[Stage N] file: problem / what the frontend needs / workaround in use`.

[Stage 0] courses/course.validation.js: createCourseSchema and updateCourseSchema both include exam_date
  with YYYY-MM-DD validation. Frontend schemas.js is missing exam_date.
  Frontend will add it in Stage 1 (gap G8).

[Stage 0] auth/auth.validation.js: updateProfileSchema requires at least one field (refine check).
  The frontend must not send an empty PATCH /auth/me request; disable the submit button when nothing changed.

[Stage 0] ai.client.js: all non-OK AI service responses are mapped to a single 503 "AI service is temporarily unavailable"
  regardless of real HTTP status (400, 404, 429 etc). Confirms G2.
  Frontend must check preconditions (exam_date set, documents ready, topic exists) before calling AI endpoints.

[Stage 2] documents list: GET /courses/:courseId/documents returns only meta.total, no per-status counts.
  Frontend needs the counts for the stats strip. Workaround: four requests with limit=1 and a status filter each.

[Stage 2] documents retry on scanned PDFs: the worker fails them permanently ("OCR is not implemented yet"),
  but POST /documents/:id/retry still accepts them (any failed document). Retrying a scanned PDF fails again.
  Frontend still shows Retry (spec) and adds the hint to upload a text-based PDF.

[Stage F0] auth/password reset (Section 5): RESOLVED in Stage F1.
  POST /auth/reset-password endpoint implemented and registered in auth.routes.js with authLimiter and resetPasswordSchema validation.
  PASSWORD_RESET_REDIRECT_URL added to env.js and .env.example, falling back to `${CLIENT_URL}/reset-password`.
  Full flow covered with 10 passing integration tests in tests/integration/passwordRecovery.test.js.

[Stage F0] app.js / CORS & Quota header (Section 5): CORS allows only GET, POST, PATCH, DELETE, OPTIONS, allows only
  Content-Type and Authorization, and exposes no response headers. Consequences: x-ai-requests-remaining is unreadable
  by the browser, PUT /priority/weights is blocked by the browser, and ai.client.js has no put method. Stage B2 fixes this.
  Frontend handles absent quota header gracefully without failing.

[Stage F0] practice/generate idempotency (Section 5): Only practice/generate supports idempotency.
  The frontend must send idempotency_key (a UUID) in the request body, not as an HTTP header.

[Stage F0] practice/questions explanations (Section 5): POST /practice/questions (`app/repositories/question_repository.py` `list_questions`) intentionally returns `explanation` while omitting `expected_answer` and `answer_rubric` (verified alongside `question_type` & `max_marks` selection).
  The UI must strictly not display `explanation` before the student answers the question.

[Stage F0] notifications metadata (Section 5): Notification metadata carries only document_id, not course_id.
  Deep links must first call GET /documents/:id to learn the course before navigating.

[Stage F0] chat sources shape mismatch (Section 5): Stored chat sources use {document_id, page_number, source_rank, excerpt};
  live chat sources use {rank, document_id, document_title, page_start, page_end, similarity, excerpt}.
  Frontend must normalise both formats in a single shared mapper.

[Stage F0] analytics gaps (Section 5): The backend report omits gap type 'never_assessed', which the gaps endpoint also returns.
  Frontend must render unknown gap types with a clean, generic style.

[Stage F0] platform health check (Section 5): usePlatformHealth is hardcoded to healthy and calls /health, not /health/full.
  Frontend will integrate real health reporting once Stage F17 is reached.

[Stage F15] analytics coverage & material suggestions: GET /courses/:courseId/coverage returns `{ threshold_for_enough, topics: [{ topic_id, topic_title, status, linked_chunk_count, links }] }`; GET /courses/:courseId/topics/:topicId/material/suggestions returns `{ topic_id, suggestions: [{ chunk_id, document_id, document_title, chunk_index, content_preview, page_start, page_end, similarity }], threshold }` (excerpt is `content_preview`, pages are `page_start`/`page_end`).
  Frontend normalizes suggestion arrays and reads `content_preview || excerpt || content || text` and `page_start ?? page_number` defensively. There is no endpoint to list/unlink already-linked passages separately, so the drawer omits unlink controls.

## Known gaps from the specification (workarounds apply)

These are limits of the current backends. The frontend should work around them as shown; none requires changes to proceed except the first.

| **#** | **Gap** | **Status** | **Effect on the frontend** | **Workaround or fix** |
| --- | --- | --- | --- | --- |
| **G1** | Chat route not registered in the Node AI router | **RESOLVED** (Stage 6) | Chat returns 404 | Resolved in Stage 6: route registered in ai.routes.js with chatSchema. |
| **G2** | Node maps every AI service error to a generic 503 | **RESOLVED** (Stage F0) | Cannot show real reasons (no exam date, no ready document) | Superseded by updated backend: real AI error passthrough (AI_SERVICE_4xx) is now implemented; frontend handles friendly 429/503/4xx via getAiErrorMessage. |
| **G3** | No endpoints for chat history or session list | **RESOLVED** (Stage F0) | Conversations vanish on reload | Superseded: backend now implements chat history and sessions; frontend integrates in Stage F8. |
| **G4** | No endpoint to resume or list practice sessions or quiz duels | **RESOLVED** (Stage F0) | Leaving mid-session loses it | Superseded: backend supports practice session listing and resume; frontend integrates in Stages F10-F11. |
| **G5** | AI worker only processes documents; no topic or question extraction | **RESOLVED** (Stage F0) | Topics and past-paper questions are manual | Superseded: backend now supports syllabus and past-paper extraction jobs; frontend integrates review in Stages F5-F6. |
| **G6** | Scanned PDFs are not supported (no OCR) | Open | Such uploads end as failed | Show a clear hint on failed documents. |
| **G7** | Gemini calls can exceed the 20 s Axios timeout | Open | False timeouts on chat and generation | Per-request timeout of 60 s and progress UI. |
| **G8** | Course form lacks exam_date though the API supports it | **RESOLVED** (Stage 1) | Study plan cannot be generated | Added exam_date in Stage 1 courses/schemas.js. |
| **G9** | Sidebar study-tool links are global, not per course | **RESOLVED** (Stage 1) | Links lead nowhere meaningful | Resolved: course workspace tabs are course-scoped. |
| **G10** | The shape of POST /practice/questions was not fixed by a schema | **RESOLVED** (Stage 0) | Possible mismatch | Confirmed resolved: schema is strict and matches spec. |


## Remaining Open Items (Updated Stage V10)

1. **Version 04 Backend Blockers (B1–B3 & ML Artifact Storage) — RESOLVED:**
   - **B1 (`src/app.js` & `src/modules/ai/ai.client.js`):** **RESOLVED.** Express CORS allows `PUT` and `Idempotency-Key`, exposes `X-AI-Requests-Remaining`, `Idempotency-Key`, and `X-Request-Id`, and `aiClient.put` is active. `ENABLE_WEIGHT_EDITING` is `true` and `AiQuotaBadge` reads the live quota header.
   - **B2 (`past-questions`, `priority/weights`, analytics filtering):** **RESOLVED.** `past_questions` returns `predicted_difficulty`, `difficulty_confidence`, and `difficulty_model_version` with `predicted_difficulty` filtering; `POST /past-questions/:id/topics/:topicId/confirm` promotes `ai_suggested` mappings to `manual` (`confidence: null`); `GET /courses/:courseId/priority/weights` returns additive `defaults`; analytics/insights filter out unconfirmed `ai_suggested` mappings.
   - **B3 (`ml.routes.js`, rate limits, AI repo cleanup, ML artifact MIME storage):** **RESOLVED.** All 12 ML routes are registered with per-user `mlTrainLimiter` on the 4 training routes (`ml.routes.js` export order fixed), and `course-documents` Supabase Storage supports `application/octet-stream` for `.joblib` model artifacts alongside clean HTTP error handling in `app/ml/registry.py`.
2. **Architectural Notes Carried Forward (Non-Blocking Workarounds in Place):**
   - `GET /courses/:courseId/documents` returns `meta.total` without per-status counts (`useDocumentStats` issues 4 `limit=1` queries).
   - `syllabus_topics` omits `extraction_confidence` / `confidence` (guarded defensively in `TopicDetailsPanel.jsx`).
   - `notifications` omits `course_id` (`NotificationBell.jsx` resolves `GET /documents/:id` before navigating).
   - Scanned PDFs fail permanently without OCR (G6) and Gemini calls require `60s` client timeout (G7); ML training calls use `90s` client timeout.
3. **Manual Live-Backend & Interactive Browser QA Still Pending Verification:**
   - Full interactive browser walkthrough across running Node + Python AI services (`V3` training, `V4` drawer save/confirm/reject, `V5` difficulty prediction, `V6` readiness, `V7` learning patterns, `V8` `/admin/models`, `V9` cross-links) could not be executed in this headless verification pass and remains tracked in Stage V10's QA checklist.

## Stage V1: Backend B1/B2/B3 Status & 4-Table Column Coverage Audit (2026-11-29)

- **Resolved from B1/B2/B3:** CORS now allows `PUT` and `Idempotency-Key`, exposes `X-AI-Requests-Remaining`, `Idempotency-Key`, and `X-Request-Id`, `GET /courses/:courseId/priority/weights` returns `defaults`, and `ENABLE_WEIGHT_EDITING` is active (`true`).

### Column Audit (`docs/02-api-contract.md` + SQL Schema vs Frontend)

1. **`documents`** (`CourseMind_AI_Backend_Repo/src/modules/documents/document.repository.js` `PUBLIC_COLUMNS`)
   - **Returned by API, not displayed on any frontend screen:** `user_id` (intentionally hidden), `processed_at` (`DocumentRow.jsx` displays `uploaded_at ?? created_at` only), `created_at` (used only as fallback when `uploaded_at` is nullish).
   - **Expected/needed by frontend, omitted by API:** No missing row field; `GET /courses/:courseId/documents` still omits per-status counts (`queued`, `processing`, `ready`, `failed`), so `useDocumentStats.js` issues 4 `limit=1` queries.

2. **`processing_jobs`** (`GET /admin/jobs` in `admin.service.js` & `admin.processing.repository.js`)
   - **Returned by API, not displayed on any frontend screen:** `recent_failures[].user_id` (not shown in `AdminJobsPage.jsx`), `recent_failures[].status` (implied `'failed'` by the failures section).
   - **Expected/needed by frontend, omitted by API:** No broken fields; `AdminJobsPage.jsx` displays truncated `document_id` / `course_id` UUIDs because `recent_failures` omits joined document/course titles.

3. **`syllabus_topics`** (`CourseMind_AI_Backend_Repo/src/modules/topics/topic.repository.js` `TOPIC_COLUMNS`)
   - **Returned by API, not displayed on any frontend screen:** `user_id` (intentionally hidden), `course_id` (workspace context), `updated_at` (`TopicDetailsPanel.jsx` displays `created_at` only).
   - **Expected/needed by frontend, omitted by API:** `extraction_confidence` / `confidence` — `TopicDetailsPanel.jsx` checks `topic.extraction_confidence != null || topic.confidence != null` to render `<ConfidenceBadge />`, which never renders because `syllabus_topics` has no confidence column in SQL or API. (`docs/02-api-contract.md` Section 3.7 also still notes `"only manual is created today"` for `origin`, though `ai_extracted` is used.)

4. **`notifications`** (`CourseMind_AI_Backend_Repo/src/modules/notifications/notification.repository.js`)
   - **Returned by API, not displayed on any frontend screen:** `read_at` (UI renders boolean `is_read` only), `metadata` (only `metadata.document_id` is read as a fallback if `document_id` is absent).
   - **Expected/needed by frontend, omitted by API:** `course_id` — `NotificationBell.jsx` needs `course_id` for direct deep-linking to `/courses/:courseId/documents` and must currently issue an extra `GET /documents/:id` call.

## Practice Formats Idempotency & Quota Notes (2026-11-29)

1. **Idempotency Architecture (`POST /courses/:id/ai/practice/generate` & `POST /courses/:id/ai/practice/formats/generate`):**
   - **Real codebase behavior:** The Node backend (`src/modules/ai/ai.controller.js` + `src/modules/ai/idempotency.js`) resolves `idempotency_key` (body `idempotency_key` > `Idempotency-Key` header > derived 120s-window UUID v5 hash), forwards it to FastAPI in the JSON body, echoes `Idempotency-Key` on the response header, and passes through `4xx` responses via `ai.client.js`. Ownership of the `ai_idempotency_requests` table lookup, `409` duplicate-in-flight rejection, and stored response replay lives inside the Python AI service (`app/services/practice_service.py` & `app/services/practice_formats_service.py`).
   - **Format-generation hash note:** `deriveIdempotencyKey` in `src/modules/ai/idempotency.js` includes `question_type` when defined (`practice/formats/generate`), keeping legacy MCQ derived keys unchanged while preventing collisions across different question formats within the 120s window.
2. **Pre-Execution Quota Consumption (`aiUsageQuota` middleware):**
   - `aiUsageQuota` (`CourseMind_AI_Backend_Repo/src/middleware/aiUsageQuota.js`) runs `supabaseAdmin.rpc('consume_ai_usage', ...)` **before** controller execution on `/chat`, `/practice/generate`, and `/practice/formats/generate`. As a result, a quota unit is consumed upfront even if downstream generation fails (409 conflict, 400 validation in AI service, or 502/503 failure). Left as designed per frozen SQL schema constraint.

## Owner-Only Student Isolation & Admin Course Counts (2026-11-29)

1. **`GET /courses/:id`, AI & Practice routes:** Updated `courseController.getById`, `aiService`, `pastPaperPracticeService`, and `practiceHistoryService` to use `courseService.getOwned(ctx, courseId)` instead of `courseService.getById` so non-owner admins receive `404 Course not found` from the Node backend before invoking AI service routes. (`PATCH`/`DELETE /courses/:id` retain `getAccessibleCourse` for admin moderation.)
2. **`GET /admin/courses` fields:** Added `owner.email`, `documents_count`, and `topics_count` via service-role count queries on `documents` and `syllabus_topics` without schema changes.
