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

## Known gaps from the specification (workarounds apply)

These are limits of the current backends. The frontend should work around them as shown; none requires changes to proceed except the first.

| **#** | **Gap** | **Effect on the frontend** | **Workaround or fix** |
| --- | --- | --- | --- |
| **G1** | Chat route not registered in the Node AI router | Chat returns 404 | Frontend frozen rule: do not fix. Build UI, handle 404 (see D-01). Developer may fix by hand. |
| **G2** | Node maps every AI service error to a generic 503 | Cannot show real reasons (no exam date, no ready document) | Check preconditions in the UI. (Passing 400 messages through in the Node AI client would be a backend change, so it is not done by the model.) |
| **G3** | No endpoints for chat history or session list | Conversations vanish on reload | Keep state in memory and sessionStorage |
| **G4** | No endpoint to resume or list practice sessions or quiz duels | Leaving mid-session loses it | Keep active session in state; warn before leaving |
| **G5** | AI worker only processes documents; no topic or question extraction | Topics and past-paper questions are manual | Build full manual CRUD; skip AI badges except origin |
| **G6** | Scanned PDFs are not supported (no OCR) | Such uploads end as failed | Show a clear hint on failed documents |
| **G7** | Gemini calls can exceed the 20 s Axios timeout | False timeouts on chat and generation | Per-request timeout of 60 s and progress UI |
| **G8** | Course form lacks exam_date though the API supports it | Study plan cannot be generated | Add the field in Stage 1 |
| **G9** | Sidebar study-tool links are global, not per course | Links lead nowhere meaningful | Decide in Stage 1: course picker or remove |
| **G10** | The shape of POST /practice/questions was not fixed by a schema | Possible mismatch | Verify with one real call before building Step B |
