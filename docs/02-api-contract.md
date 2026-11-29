# API contract

Source: the Frontend Feature Specification, built from the Node backend routes and Zod schemas, the AI service routes and the SQL schema v2. Stage 0 verifies this against the real code (read only). Where reality differs, `06-backend-issues.md` wins over this file.

## Backend contract (applies to every endpoint)

## 3.1 Envelope

Success: { "success": true, "data": ..., "meta": { page, limit, total, total_pages... } }

Error:   { "success": false, "error": { "code", "message", "details?", "request_id" } }

Lists carry pagination in meta. Use error.code for logic and error.message for display. Show request_id in a "technical details" area on unexpected errors so problems can be traced in the backend logs.

## 3.2 Authentication

- Send Authorization: Bearer <access_token> on every request except /health and /auth/register, /auth/login, /auth/refresh.

- login and register return { user, session }. session has access_token, refresh_token, expires_at. Register may return requires_email_confirmation: true with session null; show a "check your email" screen.

- user has id, email, full_name, role (user or admin), avatar_url, created_at.

- On 401 the existing apiClient refreshes once and retries. If refresh fails the user is logged out.

## 3.3 Pagination and lists

- Query params: page (default 1), limit (1 to 50, default 10), search (max 100 chars). Courses also take sort_by (created_at, updated_at, title) and order (asc, desc).

- A page beyond the last returns an empty list, not an error.

## 3.4 Error codes the UI must handle

| **HTTP** | **code** | **Meaning** | **UI behaviour** |
| --- | --- | --- | --- |
| 400 | VALIDATION_ERROR / BAD_REQUEST | Bad input (details lists fields) | Show field errors under inputs |
| 401 | UNAUTHORIZED / INVALID_TOKEN / INVALID_CREDENTIALS | Not logged in or bad credentials | Login form: generic message. Elsewhere: refresh then logout |
| 403 | FORBIDDEN / EMAIL_NOT_CONFIRMED | Role or unconfirmed email | Explain; for email show resend guidance |
| 404 | NOT_FOUND | Missing or not yours (identical on purpose) | Not-found state; never say "belongs to someone else" |
| 409 | CONFLICT / EMAIL_ALREADY_REGISTERED | Duplicate or wrong state (for example retry a non-failed document) | Show the message as a toast or inline |
| 413 | PAYLOAD_TOO_LARGE | PDF above 25 MB | Block in the file picker first |
| 429 | TOO_MANY_REQUESTS | Rate limited | Ask the user to wait; disable the button for a short time |
| 503 | SERVICE_UNAVAILABLE | Storage or AI service problem | Friendly retry message (see 3.5) |
| 500 | INTERNAL_ERROR / DATABASE_ERROR | Unexpected | Generic message plus request_id |

## 3.5 AI error passthrough & timeouts

The Node AI client forwards `AI_SERVICE_4xx` errors, `429` rate/quota limits, and `503` service-unavailable errors. All AI-backed frontend hooks and views standardize error messaging through `getAiErrorMessage` (`src/utils/aiErrors.js`) while also checking preconditions (exam date set, ready documents present, syllabus topics present) before calling AI endpoints.

## 3.6 Timeouts

apiClient uses a 20 second timeout. Gemini-backed calls (chat answer, question generation) can take longer. Give those calls their own larger timeout (for example 60 seconds) through the Axios request config, and show a progress state with text such as "Reading your material...". ML model training endpoints (`POST /courses/:courseId/ml/topic-classifier/train`, `POST /courses/:courseId/ml/difficulty/train`, `POST /ml/patterns/train`, `POST /admin/ml/performance/train`) use a `90s` (`90000 ms`) client timeout via `ML_TRAIN_TIMEOUT_MS`.

## 3.7 Enumerations

| **Name** | **Values** |
| --- | --- |
| **document_type** | syllabus, lecture_material, past_paper |
| **document status** | queued, processing, ready, failed |
| **question_type (past paper)** | short, long, mcq, numerical, unknown |
| **review_status** | pending, reviewed, rejected |
| **difficulty** | easy, medium, hard |
| **performance_label** | Strong (80% and above), Developing (50 to 79), Weak (below 50), Not Yet Assessed |
| **topic origin** | manual, ai_extracted |
| **mapping_method (past-question topics)** | manual, ai_suggested |
| **readiness band** | high / strong, medium / developing, low / weak |
| **study plan status** | active, archived |
| **quiz duel winner** | student, ai, draw (null while in progress) |



# Appendix A. Complete endpoint reference

All paths are relative to /api/v1. Auth column: none, user (Bearer token), admin (Bearer token and admin role).

| **Method** | **Path** | **Auth** | **Body** | **Query** |
| --- | --- | --- | --- | --- |
| **GET** | /health | none | - | - |
| **GET** | /health/full | none | - | - |
| **POST** | /auth/register | none | { email, password 8-72 with letter and digit, full_name 2-150 } | - |
| **POST** | /auth/login | none | { email, password } | - |
| **POST** | /auth/refresh | none | { refresh_token } | - |
| **POST** | /auth/logout | user | - | - |
| **POST** | /auth/forgot-password | none | { email } | - |
| **POST** | /auth/reset-password | none | { token_hash, password } | - |
| **GET** | /auth/me | user | - | - |
| **PATCH** | /auth/me | user | { full_name?, avatar_url?, program?, semester?, preferred_language? } | - |
| **DELETE** | /auth/me | user | - | - |
| **GET** | /notifications | user | - | page, limit, unread_only |
| **PATCH** | /notifications/:id/read | user | - | - |
| **GET** | /courses | user | - | page, limit, search, sort_by, order |
| **POST** | /courses | user | { title, course_code?, semester?, description?, exam_date? YYYY-MM-DD, hours_per_day? } | - |
| **GET** | /courses/:id | user | - | - |
| **PATCH** | /courses/:id | user | any of the create fields (at least one) | - |
| **DELETE** | /courses/:id | user | - | - |
| **GET** | /courses/:id/ai/agents/course-dashboard | user | - | - |
| **GET** | /admin/stats | admin | - | - |
| **GET** | /admin/users | admin | - | page, limit, search |
| **POST** | /admin/users/:id/suspend | admin | { reason? } | - |
| **POST** | /admin/users/:id/restore | admin | - | - |
| **GET** | /admin/courses | admin | - | page, limit, search |
| **GET** | /admin/jobs | admin | - | - |
| **POST** | /courses/:courseId/documents | user | multipart: file, document_type, title?, academic_year? | - |
| **GET** | /courses/:courseId/documents | user | - | page, limit, search, document_type, status |
| **GET** | /documents/:id | user | - | - |
| **GET** | /documents/:id/download | user | - | - |
| **POST** | /documents/:id/retry | user | - | - |
| **POST** | /documents/:id/extraction/retry | user | - | - |
| **DELETE** | /documents/:id | user | - | - |
| **GET** | /courses/:courseId/topics | user | - | - |
| **POST** | /courses/:courseId/topics | user | { title, description?, parent_topic_id?, position?, reviewed? } | - |
| **PATCH** | /topics/:id | user | any topic field (at least one) | - |
| **DELETE** | /topics/:id | user | - | - |
| **GET** | /courses/:courseId/prerequisites | user | - | - |
| **POST** | /courses/:courseId/prerequisites | user | { topic_id, prerequisite_topic_id } | - |
| **DELETE** | /prerequisites/:id | user | - | - |
| **GET** | /courses/:courseId/past-questions | user | - | page, limit, search, review_status, paper_year, document_id, predicted_difficulty (`easy \| medium \| hard`; items also include `predicted_difficulty`, `difficulty_confidence`, `difficulty_model_version`) |
| **POST** | /courses/:courseId/past-questions | user | { document_id, question_text, question_type?, question_number?, marks?, paper_year?, page_number? } | - |
| **PATCH** | /past-questions/:id | user | question fields and review_status (at least one) | - |
| **DELETE** | /past-questions/:id | user | - | - |
| **POST** | /past-questions/:id/topics | user | { topic_id } | - |
| **POST** | /past-questions/:id/topics/:topicId/confirm | user | - (promotes `ai_suggested` mapping to `manual` with `confidence: null`) | - |
| **DELETE** | /past-questions/:id/topics/:topicId | user | - | - |
| **GET** | /courses/:id/ai/topic-stats | user | - | - |
| **POST** | /courses/:id/ai/chat | user | { question 3-4000, session_id?, depth?, simplify?, include_examples? } | - |
| **GET** | /courses/:id/ai/chat/sessions | user | - | - |
| **GET** | /courses/:id/ai/chat/sessions/:sessionId | user | - | - |
| **POST** | /courses/:id/ai/practice/generate | user | { topic_id, document_id, number_of_questions 1-20, difficulty, idempotency_key? } | - |
| **POST** | /courses/:id/ai/practice/formats/generate | user | { topic_id, document_id, question_type, number_of_questions, difficulty } | - |
| **POST** | /courses/:id/ai/practice/questions | user | { topic_id?, limit 1-100 } | - |
| **POST** | /courses/:id/ai/practice/sessions | user | { topic_id?, question_ids[1-50] unique } | - |
| **POST** | /courses/:id/ai/practice/formats/sessions | user | { topic_id?, question_ids[1-50] unique } | - |
| **POST** | /courses/:id/ai/practice/sessions/:sessionId/attempts | user | { question_id, selected_option_id, response_time_seconds? } | - |
| **POST** | /courses/:id/ai/practice/formats/sessions/:sessionId/attempts | user | { question_id, selected_option_id?, response_text?, self_rating?, response_time_seconds? } | - |
| **POST** | /courses/:id/ai/practice/sessions/:sessionId/report | user | - | - |
| **POST** | /courses/:id/ai/practice/past-paper/questions | user | { topic_id?, limit? } | - |
| **POST** | /courses/:id/ai/practice/past-paper/sessions | user | { question_ids[1-50], topic_id? } | - |
| **POST** | /courses/:id/ai/practice/past-paper/sessions/:sessionId/attempts | user | { question_id, response_text, response_time_seconds? } | - |
| **POST** | /courses/:id/ai/practice/topics/:topicId/branch-session | user | { max_questions_per_topic?, max_total_questions? } | - |
| **GET** | /courses/:id/practice/attempts | user | - | page, limit |
| **GET** | /courses/:id/practice/incorrect | user | - | page, limit |
| **POST** | /courses/:id/ai/agents/dashboard | user | {} | - |
| **POST** | /courses/:id/ai/agents/prerequisites/:topicId | user | - | - |
| **POST** | /courses/:id/ai/agents/syllabus/:topicId/subtree | user | - | - |
| **POST** | /courses/:id/ai/agents/study-plan/generate | user | - | - |
| **POST** | /courses/:id/ai/agents/study-plan/current | user | - | - |
| **POST** | /courses/:id/ai/agents/study-plan/complete | user | { item_id } | - |
| **PATCH** | /courses/:id/ai/agents/study-plan/items/:itemId | user | { action, scheduled_date?, reason? } | - |
| **GET** | /courses/:id/ai/activity-history | user | - | limit, offset |
| **POST** | /courses/:id/ai/quiz-duel/start | user | { topic_id } | - |
| **POST** | /courses/:id/ai/quiz-duel/answer | user | { game_id, question_id, selected_option_id, position 0-8 } | - |
| **GET** | /courses/:courseId/priority | user | - | - |
| **GET** | /courses/:courseId/topics/:topicId/evidence | user | - | - |
| **GET** | /courses/:courseId/paper-insights | user | - | - |
| **GET** | /courses/:courseId/coverage | user | - | - |
| **GET** | /courses/:courseId/gaps | user | - | - |
| **GET** | /courses/:courseId/topics/:topicId/material/suggestions | user | - | limit |
| **POST** | /courses/:courseId/topics/:topicId/material | user | { chunk_id } | - |
| **GET** | /courses/:courseId/knowledge-map | user | - | - |
| **GET** | /courses/:courseId/knowledge-map/topics/:topicId | user | - | limit |
| **GET** | /courses/:courseId/priority/weights | user | - | - (returns `{ weights, defaults }`) |
| **PUT** | /courses/:courseId/priority/weights | user | { frequency, marks, syllabus_weight, mastery } (active after Stage B1/B2/V1) | - |
| **GET** | /courses/:courseId/ml/status | user | - | - |
| **POST** | /courses/:courseId/ml/topic-classifier/train | user | { include_ai_links?, force? } (`90s` client timeout) | - |
| **POST** | /courses/:courseId/ml/classify-questions | user | { question_ids?, save?, min_confidence?, limit? } | - |
| **GET** | /courses/:courseId/ml/difficulty/status | user | - | - |
| **POST** | /courses/:courseId/ml/difficulty/train | user | { force? } (`90s` client timeout) | - |
| **POST** | /courses/:courseId/ml/difficulty/predict | user | { question_ids?, save?, min_confidence?, limit? } | - |
| **GET** | /courses/:courseId/ml/readiness | user | - | difficulty (`easy \| medium \| hard`) |
| **GET** | /courses/:courseId/ml/learning-patterns | user | - | - |
| **GET** | /ml/patterns/status | user/admin | - | - |
| **POST** | /ml/patterns/train | admin | { force? } (`90s` client timeout) | - |
| **GET** | /admin/ml/performance/status | admin | - | - |
| **POST** | /admin/ml/performance/train | admin | { force? } (`90s` client timeout) | - |
