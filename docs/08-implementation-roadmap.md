CourseMind AI: Frontend Implementation Roadmap
Version 1.0 | 22 November 2026 | Prepared from the Backend, AI Services and Frontend repositories, the SQL schema (v3.0) and the Implemented Features Report (v03)
1. Purpose and how to use this document
The backend and AI service already expose roughly 90 endpoints. The frontend wires about 40 of them. This document lists every feature that exists in the backend but is missing or incomplete in the frontend, and splits the work into small, ordered stages that a coding agent (Antigravity, Gemini Flash class model) can finish one at a time without exhausting its context.
How to use it:
Save the exported Markdown as docs/08-implementation-roadmap.md in the frontend repo.
Run one stage per agent session. Start a fresh session for every stage.
Give the agent only the stage text plus docs/00-rules.md. Every stage ends with a short ready-to-paste prompt.
Stages are ordered by dependency. Do not skip ahead. Stages B1 and B2 change the Node backend and are the only exceptions to the frontend-only rule.
Scope of this review: everything here comes from reading the code and documents. No repo was built, linted or tested during the review, so statements in the frontend docs such as builds cleanly are unverified. Stage F0 re-checks this.
2. How the system fits together
Request path: React frontend, then Node/Express at /api/v1, then the Python FastAPI AI service at /internal (shared secret AI_INTERNAL_KEY), then Supabase (Postgres, Auth, Storage) and Google Gemini.
The browser talks only to the Node backend. It never calls the AI service and never holds its key.
A Python worker claims jobs from the database. Upload creates a process_document job (text extraction, chunking of about 1,200 characters, embeddings). Syllabus and past-paper documents then queue an extraction job that creates topics or past-paper questions marked as AI-extracted and unreviewed.
The Node backend owns accounts, courses, documents, topics, past questions, notifications, admin and analytics proxying. The AI service owns chat (RAG), question generation, grading, agents, study plans, quiz duel and analytics computation.
Success responses use the envelope { success: true, data, meta? }. Frontend services return response.data.data (plus meta for lists), as the existing services already do.
Quota: endpoints marked Q below count against a daily AI limit (default 100). Over the limit the backend returns 429. The remaining count is sent in the X-AI-Requests-Remaining header, but the browser cannot read it until Stage B2 is done.
AI errors: 4xx errors from the AI service are passed through with code AI_SERVICE_<status> and the AI message. 5xx becomes 503 SERVICE_UNAVAILABLE.
3. Current frontend (Stages 0 to 10, already built)
Auth (login, register, refresh, logout, edit name only); course CRUD with exam date; documents (upload, polling, retry, download, delete); syllabus tree with prerequisites and BFS/DFS modals; past-paper CRUD, review and topic mapping; topic insights (topic-stats); single-session chat with sources; MCQ-only practice; study plan (generate, view, complete) and agent advisor; Quiz Duel; dashboard; admin stats, users and courses.
Stack: React 19, Vite, React Router 7, TanStack Query, Axios, React Hook Form with Zod, Bootstrap 5 and react-bootstrap, SCSS, oxlint. Feature folders under src/features/<name>/{services,hooks,components,pages,schemas.js}. Course workspace tabs: overview, documents, syllabus, past-papers, chat, practice, quiz-duel, insights, study-plan.
4. Gap analysis: backend features missing in the frontend
Area
Missing in the frontend
Stage
Auth
Forgot password and reset screens; profile fields avatar_url, program, semester, preferred_language; delete account
B1, F1, F2
Courses
hours_per_day (study planner depends on it)
F3
Notifications
Bell, unread count, mark read, deep link
F4
Documents
Extraction retry (/documents/:id/extraction/retry), extraction status hints
F5
AI-extracted data
Topic origin and source pages, past-paper extraction confidence, review queue
F6
Chat
Depth, simplify and include-examples controls; evidence_strength; AI example label
F7
Chat
Session list and resume (stored sources use a different shape)
F8
Practice
True/false, short and long answer formats with self-assessment
F9
Practice
Past-paper practice and branch (DFS) practice
F10
Practice
Session report, attempt history, incorrect-answer review, mistake_follow_up
F11
Study plan
Task types, minutes, feasibility warning, skip and reschedule, activity timeline
F12
Course dashboard
agents/course-dashboard unused
F13
Insights
Priority ranking, evidence, paper insights
F14
Insights
Coverage, gaps, material suggestions and linking
F15
Insights
Knowledge map; priority weights (needs B2)
F16
Admin
Suspend and restore, account status, jobs monitor, real health (/health/full)
F17
Cross-cutting
Quota display and error handling, regression pass
F0, F18
5. Corrections and backend findings that shape the plan
The frontend docs list gaps G2 to G5 as open. They no longer hold: the backend now has chat history, syllabus and past-paper extraction, and real AI error passthrough.
Password reset is incomplete: POST /auth/forgot-password sends the email, but no endpoint sets the new password. Stage B1 adds it. The variable PASSWORD_RESET_REDIRECT_URL is read directly from process.env and is missing from env.js and .env.example.
CORS (src/app.js) allows only GET, POST, PATCH, DELETE, OPTIONS, allows only the headers Content-Type and Authorization, and exposes no response headers. Consequences: the quota header is unreadable, PUT /priority/weights is blocked by the browser, and ai.client.js has no put method. Stage B2 fixes this.
Only practice/generate supports idempotency. Send idempotency_key (a UUID) in the body, not as a header.
POST /practice/questions returns each question with its explanation. The UI must not display it before the student answers.
Notification metadata carries only document_id, not course_id. Deep links must first call GET /documents/:id to learn the course.
Stored chat sources use {document_id, page_number, source_rank, excerpt}; live chat sources use {rank, document_id, document_title, page_start, page_end, similarity, excerpt}. Normalise both in one mapper.
The report omits the gap type never_assessed, which the gaps endpoint also returns. Render unknown gap types with a generic style.
usePlatformHealth is hardcoded to healthy and calls /health, not /health/full.
6. Stage overview
ID
Stage
Depends on
Approx. files
B1
Backend: password reset endpoint
none
6
B2
Backend: CORS and PUT support (needs owner approval)
none
3
F0
Baseline check, doc refresh, shared helpers
none
8
F1
Password recovery screens
B1
10
F2
Full profile and delete account
F0
7
F3
Course hours per day
F0
6
F4
Notifications bell
F0
9
F5
Extraction retry and hints
F0
6
F6
AI-extracted data review UX
F5
10
F7
Chat options and evidence rating
F0
9
F8
Chat history and resume
F7
8
F9
Format-aware practice
F0
11
F10
Past-paper and branch practice
F9
10
F11
Report, history, incorrect review
F9
10
F12
Study plan upgrades and activity
F3
11
F13
Course dashboard integration
F12
7
F14
Insights A: priority, evidence, paper insights
F0
10
F15
Insights B: coverage, gaps, material linking
F14
10
F16
Insights C: knowledge map and weights
F14, B2
9
F17
Admin: suspend, jobs, real health
F0
9
F18
Quota UX, regression and polish
all
8
Stage numbering differs from the earlier summary: password recovery is now its own stage (F1), so later stages shifted by one.
7. Working agreement for every stage
One stage per session. Read docs/00-rules.md, this stage, and only the contract source files the stage names. Do not read the whole repo.
Frontend stages are frontend-only. The Node backend and AI service are read-only, the SQL schema is never changed, and no new npm package is added without asking. Stages B1 and B2 suspend rule 1 of 00-rules.md for the listed backend files only.
Copy the structure of a sibling feature (for example features/documents) rather than inventing patterns. Services contain Axios calls only. One query-key factory per feature, with the courseId in every course-scoped key.
Backend schemas are strict and reject unknown fields. Send only documented fields, and omit fields that did not change.
Every screen needs loading, error (with retry), empty (with a call to action) and success states.
If the backend behaves differently from this document, trust the code, build to the real behaviour, and log it in docs/06-backend-issues.md.
At the end run npm run lint and npm run build. Report every file created or changed. Say plainly what was not tested. Tick the stage in docs/04-stage-map.md and add a note to docs/05-progress-log.md.
If the stage is too big for the remaining context, stop at the split point named in the stage and report what is left. Do not half-finish a file.
8. Backend stages
Stage B1: Password reset endpoint (Node backend)
Purpose. Let a student set a new password after the reset email. Today the email is sent but nothing completes the reset.
Design. The reset email link will carry a single-use token_hash. The frontend sends it with the new password to a new endpoint. The backend verifies the hash with Supabase, sets the password with the admin API, and revokes all sessions. This avoids accepting an ordinary access token as proof of identity, which would let any stolen session change the password without the old one.
Owner manual step (not for the agent). In the Supabase dashboard, Authentication, Email Templates, Reset Password, change the link to {{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery. Set Site URL to the frontend origin. Without this the endpoint cannot be used.
Contract.
POST /api/v1/auth/reset-password, no auth, rate-limited with authLimiter.
Body (strict): token_hash (string, 1 to 512 chars) and password (same rules as registration: 8 to 72 chars, at least one letter and one number).
Success 200: { message: 'Password updated. Please log in with your new password.' }.
Errors: invalid, used or expired hash returns 401 INVALID_TOKEN with message This reset link is invalid or has expired.; weak password returns 400 VALIDATION_ERROR; new password equal to the old one (Supabase code same_password) returns 400 VALIDATION_ERROR on field password; suspended accounts return 403 ACCOUNT_SUSPENDED.
Files to change (backend, read each before editing).
src/modules/auth/auth.validation.js: add resetPasswordSchema, reusing the existing passwordSchema.
src/modules/auth/auth.service.js: add resetPassword({ token_hash, password }). Steps: createAnonClient().auth.verifyOtp({ token_hash, type: 'recovery' }); on error throw UnauthorizedError('This reset link is invalid or has expired.', ERROR_CODES.INVALID_TOKEN); load the profile with the admin client and refuse suspended accounts; supabaseAdmin.auth.admin.updateUserById(user.id, { password }) and map errors through mapAuthError (add a same_password case); finally supabaseAdmin.auth.admin.signOut(session.access_token, 'global'), logging but not failing if that step errors.
src/modules/auth/auth.controller.js and auth.routes.js: add the handler and route.
src/config/env.js and .env.example: declare PASSWORD_RESET_REDIRECT_URL (optional, fall back to the first CLIENT_URL plus /reset-password) and use env. instead of process.env in forgotPassword.
tests/integration/auth.test.js: add tests for validation failure, invalid hash and success with the Supabase calls mocked in the same style as existing tests. Run npm test and report the result.
Acceptance. Route exists and validates; unknown body fields are rejected; invalid hash gives 401; success path updates the password and revokes sessions; existing auth tests still pass; no other module changed.
Fallback if the email template cannot be changed. Accept access_token from the default redirect hash instead, verify with supabaseAdmin.auth.getUser, and reject tokens older than 10 minutes. This is weaker and should be used only temporarily.
Prompt: You are working in the Node backend only. Read docs/08-implementation-roadmap.md Stage B1 and implement it exactly, touching only the listed files. Do not modify the frontend, AI service or schema. Run the tests and report.
Stage B2: CORS, PUT and quota header support (Node backend, needs owner approval)
Purpose. Three browser-facing problems block frontend features: the quota header is unreadable, PUT requests are rejected by CORS, and the AI client cannot send PUT. This stage was not part of the password reset request, so run it only after the owner approves.
Changes.
src/app.js: add PUT to methods; add exposedHeaders: ['X-AI-Requests-Remaining', 'Idempotency-Key', 'X-Request-Id']; add Idempotency-Key to allowedHeaders.
src/modules/ai/ai.client.js: add put: (path, body) => request('PUT', path, { body }) and check that request handles the PUT method.
Check analytics.service.js updateWeights calls aiClient.put and passes the validated body; fix only what is broken.
Add one integration test for PUT /courses/:courseId/priority/weights and one asserting the exposed header.
Acceptance. A browser preflight for PUT passes; X-AI-Requests-Remaining appears in Access-Control-Expose-Headers; tests pass.
Prompt: Node backend only. Implement Stage B2 of docs/08-implementation-roadmap.md. Touch only the listed files and report the test result.
9. Frontend stages
Stage F0: Baseline check, documentation refresh and shared helpers
Purpose. Confirm the starting point is healthy and add the small shared pieces that later stages reuse, so they do not each reinvent them.
Work.
Run npm ci, npm run lint, npm run build. Record the results in docs/05-progress-log.md. Fix only errors that break the build.
Update docs/06-backend-issues.md: close G2 to G5; add the findings from section 5 of this roadmap.
Update docs/04-stage-map.md: add stages F1 to F18 as not started.
Create src/utils/aiErrors.js: getAiErrorMessage(error) returning friendly text for 429 (daily limit reached), 503 (AI temporarily unavailable), AI_SERVICE_4xx (use the message from the response) and fallback to the existing getErrorMessage.
Create src/services/aiQuota.js: a tiny subscribable store holding remaining (number or null), plus src/hooks/useAiQuota.js using useSyncExternalStore.
In src/services/apiClient.js add a response interceptor that reads x-ai-requests-remaining when present and writes it to the store. If the header is absent (B2 not done) nothing happens.
Create src/utils/formatMinutes.js (for example 90 becomes 1 h 30 min) and src/utils/formatPercent.js.
Acceptance. Lint and build results recorded; helpers exist with no UI change; existing screens behave as before.
Prompt: Read docs/00-rules.md and Stage F0 of docs/08-implementation-roadmap.md. Do exactly the 7 listed items, nothing else.
Stage F1: Password recovery screens [COMPLETED]
Purpose. Let a student request a reset email and set a new password. Status: Completed and verified with backend integration and 10 passing tests.
Depends on. B1 deployed or running locally, and the Supabase email template change.
Endpoints. POST /auth/forgot-password with { email } (always returns the same message, 5 failures per 15 minutes limit) and POST /auth/reset-password with { token_hash, password }.
Create. features/auth/pages/ForgotPasswordPage.jsx, ResetPasswordPage.jsx; components/ForgotPasswordForm.jsx, ResetPasswordForm.jsx; hooks/useForgotPassword.js, useResetPassword.js.
Change. features/auth/services/auth.service.js (two functions, both with skipAuthRefresh: true); features/auth/schemas.js (email schema; password schema equal to registration; confirm password must match); constants/routes.js (FORGOT_PASSWORD: '/forgot-password', RESET_PASSWORD: '/reset-password'); app/router.jsx (both as guest routes); LoginForm.jsx (a Forgot password link).
Behaviour.
Forgot page: email field, submit, then a success panel showing the generic message regardless of whether the account exists. Handle 429 with the quota text.
Reset page: read token_hash from the query string with useSearchParams. Remove it from the URL on mount (replace). If it is missing, show an invalid-link state with a button to request a new link. Reuse PasswordInput and PasswordStrength.
On success show a toast and go to login. On 401 INVALID_TOKEN show the expired-link state. Show field errors from VALIDATION_ERROR.
Acceptance. Both routes reachable when logged out and redirect logged-in users; every state is reachable; no token remains in the address bar after load.
Prompt: Read docs/00-rules.md and Stage F1 of docs/08-implementation-roadmap.md. Implement only that stage by copying the structure of LoginPage and LoginForm.
Stage F2: Full profile and delete account [COMPLETED]
Purpose. The profile modal edits only the name. The backend also stores avatar, program, semester and language, and supports account deletion.
Endpoints. PATCH /auth/me (any of full_name 2 to 150, avatar_url valid URL up to 2048 or null, program 2 to 150 or null, semester 1 to 50 or null, preferred_language 2 to 30, never null; at least one field). DELETE /auth/me.
Change. features/auth/components/UserProfileModal.jsx, schemas.js, hooks/useUpdateProfile.js, services/auth.service.js, components/layout/Navbar.jsx (show avatar when present, initials otherwise), contexts/AuthContext.jsx (add a clearSession path if none exists). Create hooks/useDeleteAccount.js and components/DeleteAccountSection.jsx.
Behaviour.
Add the four fields. Send only changed fields; send null to clear avatar, program and semester; never send null for language. Check the profiles.preferred_language default in the schema file and use the same code format in a select.
Avatar is a URL field with a small preview that falls back to initials on load error. No file upload exists in the backend.
Danger zone: Delete account opens ConfirmDialog; the user must type DELETE. On success clear tokens and the query cache and go to the landing page with a toast. On 503 show the backend message (stored files could not be removed) and keep the account.
Acceptance. Edits persist after reload; clearing a field works; deletion requires typed confirmation and signs the user out.
Prompt: Read docs/00-rules.md and Stage F2 of docs/08-implementation-roadmap.md. Implement only that stage.
Stage F3: Course hours per day [COMPLETED]
Status: Completed
Purpose. The study planner budgets each day from hours_per_day. The course form has no field for it.
Endpoints. POST /courses and PATCH /courses/:id accept hours_per_day (number 0.5 to 12, optional, never null).
Change. features/courses/schemas.js, components/CourseFormModal.jsx, components/CourseOverview.jsx, components/ExamCountdownCard.jsx, components/CourseCard.jsx (optional small line), and pages/CourseOverviewPage.jsx only if data wiring needs it.
Behaviour. Number input with step 0.5, helper text Used by your study plan. Default is 2 hours. Show Daily study time on the overview. When exam_date is empty, show a hint that the study plan needs an exam date. On edit send the field only if it changed and is a valid number.
Acceptance. Values below 0.5 or above 12 are rejected in the form; the value survives a reload; the study plan stage later reads it from the course.
Prompt: Read docs/00-rules.md and Stage F3 of docs/08-implementation-roadmap.md. Implement only that stage.
Stage F4: Notifications bell [COMPLETED]
Status: Completed
Purpose. The worker creates a notification when a document becomes ready or fails. The frontend has no way to show them.
Endpoints. GET /notifications?limit= (1 to 100, default 30) returns the latest notifications and the total unread count. PATCH /notifications/:id/read marks one as read. Each notification has id, document_id, notification_type (document_ready or document_failed), title, message, is_read, read_at, metadata, created_at. There is no mark-all-read endpoint, so do not build one.
Contract source (read first). src/modules/notifications/notification.service.js in the backend, to confirm the wrapper key names of the list response.
Create. features/notifications/services/notification.service.js, hooks/notificationKeys.js, hooks/useNotifications.js, hooks/useMarkNotificationRead.js, components/NotificationBell.jsx, components/NotificationItem.jsx. Change. components/layout/Navbar.jsx.
Behaviour.
Bell in the navbar with an unread badge (show 9+ above nine). Dropdown lists the latest items with icon by type, relative time and unread dot.
Poll every 30 seconds while the tab is visible (refetchIntervalInBackground: false). Use the existing services/polling.js conventions if they fit.
Clicking an item marks it read, then deep-links. metadata holds only document_id, so call GET /documents/:id, read its course_id, and navigate to coursePath(courseId, COURSE_TAB.DOCUMENTS). If the document no longer exists (404) show a toast that it was deleted and still mark the item read. If document_id is null just mark it read.
Use optimistic update for the unread count and roll back on error.
States: loading skeleton, error with retry, empty (You are all caught up), list.
Acceptance. Uploading a PDF eventually produces a notification; the badge drops after reading; deep link lands on the documents tab of the right course.
Prompt: Read docs/00-rules.md and Stage F4 of docs/08-implementation-roadmap.md. Implement only that stage.
### Stage F5: Extraction retry and extraction hints [COMPLETED]
Purpose. Syllabus and past-paper documents trigger a second job that extracts topics or questions. If it fails, or the student wants it redone, they currently have no control.
Endpoint. POST /documents/:id/extraction/retry (counts against quota). Allowed only for documents whose status is ready and type is syllabus or past_paper; otherwise 409. Re-running replaces only unreviewed AI-extracted rows. Manual and reviewed rows are never overwritten.
Contract source (read first). The select list in src/modules/documents/document.repository.js and the documents table in the SQL schema, to see which extraction status or error columns exist. Show them if they exist; do not invent any.
Change. features/documents/services/document.service.js, hooks/useDocumentMutations.js, components/DocumentRow.jsx, components/DocumentUploadModal.jsx, constants.js. Create. components/ExtractionRetryDialog.jsx.
Behaviour.
Row action Re-run extraction shown only for eligible documents. The dialog states that unreviewed AI results will be replaced and reviewed or manual items are kept.
On success: toast, then invalidate the topics, prerequisites and past-questions query keys of the course (import the key factories, do not duplicate them).
On 409 show the backend message. On 429 show the daily-limit message from getAiErrorMessage.
For ready syllabus and past-paper rows add a link to the Syllabus or Past papers tab respectively. In the upload modal add a hint under those types: After processing, CourseMind extracts topics or questions for you to review.
Acceptance. The action is hidden for lecture material and for non-ready documents; the retry updates the related tabs without a page reload.
Prompt: Read docs/00-rules.md and Stage F5 of docs/08-implementation-roadmap.md. Implement only that stage.
Stage F6: AI-extracted data review experience [COMPLETED]
Purpose. Extracted topics and past-paper questions are unreviewed until the student confirms them, and only reviewed questions feed analytics and past-paper practice. The UI should make that obvious and make reviewing fast.
Contract source (read first). The select lists in topic.repository.js and pastQuestion.repository.js, and the topics and past_questions tables in the SQL schema. Confirm the exact names of origin, reviewed, extraction confidence, source page and mapping-origin fields before coding.
Endpoints already wired. PATCH /topics/:id with { reviewed: true }; PATCH /past-questions/:id with { review_status } (pending, reviewed, rejected); POST /past-questions/:id/topics; DELETE /past-questions/:id/topics/:topicId. No bulk endpoint exists.
Create. components/shared/ExtractionBadge.jsx (AI-extracted or Manual), components/shared/ConfidenceBadge.jsx (renders only when a number exists: below 0.5 Low, below 0.8 Medium, else High; always a text label, never colour alone).
Change. Syllabus: TopicTreeNode.jsx, TopicDetailsPanel.jsx, SyllabusStats.jsx. Past papers: PastPaperRow.jsx, PastPaperCard.jsx, PastPaperDetailModal.jsx, PastPaperFilters.jsx, QuestionReviewActions.jsx, constants.js.
Behaviour.
Badges and source page shown where the data exists. Topic mapping chips show whether a mapping was manual or AI.
A banner on each screen: N AI-extracted items need review, with a one-click filter Needs review. Past papers also show: Only reviewed questions are used for insights and past-paper practice.
Quick actions Confirm and Reject on each item, with optimistic update and rollback. Rejected questions stay listed under a Rejected filter.
Keep the Stage 3 and 4 behaviour unchanged for items without extraction data.
Acceptance. Counts match the list; confirming an item removes it from the needs-review filter; nothing breaks for manual-only courses.
Split point. 6A syllabus, 6B past papers.
Prompt: Read docs/00-rules.md and Stage F6 of docs/08-implementation-roadmap.md. Do 6A first, report, then 6B only if context remains.
Stage F7: Chat options and evidence rating [COMPLETED]
Purpose. The chat endpoint accepts answer style controls and returns an evidence rating and AI-example flags that the UI ignores.
Endpoint. POST /courses/:id/ai/chat (Q). Body: question (3 to 4000 chars), session_id (uuid or null), depth (short, detailed default, step_by_step), simplify (boolean), include_examples (boolean). Response: session_id, message_id, answer, depth, simplified, include_examples, evidence_strength (strong, partial, insufficient), insufficient_evidence, contains_ai_examples, ai_examples, sources[] with rank, document_id, document_title, page_start, page_end, similarity, excerpt.
Contract source (read first). app/services/rag_service.py in the AI service, to see exactly how AI-written examples are wrapped inside the answer text.
Create. components/ChatOptionsBar.jsx, components/EvidenceBadge.jsx. Change. ChatComposer.jsx, ChatMessage.jsx, ChatSourceList.jsx, ChatSourceCard.jsx, schemas.js, constants.js, utils/formatChatMessage.jsx, hooks/useSendMessage.js.
Behaviour.
Options bar above the input: depth as a segmented control (Short, Detailed, Step by step), toggles Simplify and Include examples. Remember the last choice in memory for the session and in localStorage under a key added to constants/storageKeys.js.
Evidence badge on every assistant message: Well supported, Partly supported, Not enough evidence, with a tooltip: A guide based on how closely your material matches. It is not a fact check.
AI example segments render in a distinct callout labelled Example added by CourseMind AI (not from your course material). If the wrapper cannot be parsed, show the label as a badge whenever contains_ai_examples is true.
When insufficient_evidence is true show a dedicated card (no sources section) suggesting the student upload or process more material, with a button to the Documents tab.
Sources show document title and page range; collapse excerpts by default.
Acceptance. Each option changes the request body; a question with no matching material shows the insufficient-evidence card; a 429 shows the daily-limit message.
Prompt: Read docs/00-rules.md and Stage F7 of docs/08-implementation-roadmap.md. Implement only that stage.
Stage F8: Chat history and resume [COMPLETED]
Purpose. Chat is currently a single session lost on refresh. The backend stores sessions and messages.
Endpoints. GET /courses/:id/ai/chat/sessions returns up to the last 30 sessions: id, course_id, user_id, title, created_at, updated_at. GET /courses/:id/ai/chat/sessions/:sessionId returns { session, messages }. Each stored message has id, session_id, role, content, model_name, insufficient_evidence, depth_mode, evidence_strength, created_at, and sources[] with only document_id, page_number, source_rank, excerpt. An unknown or foreign session returns 404.
Create. utils/normalizeChatSources.js (maps stored sources to the live shape: page_start and page_end both equal page_number, rank from source_rank, document_title looked up from the course documents query cache, falling back to Document), components/ChatSessionList.jsx, hooks/useChatSessions.js, hooks/useChatSessionDetail.js. Change. services/chat.service.js, hooks/chatKeys.js, pages/AIChatPage.jsx, ChatHeader.jsx.
Behaviour.
Session list as a side panel on desktop and an offcanvas on mobile, newest first, with a New chat button. Selecting a session loads its messages; sending continues it with session_id. After the first message of a new chat, store the returned session_id and refresh the list.
Stored messages do not include contains_ai_examples or similarity. Render them with the evidence badge and sources only where the data exists.
On 404 for a session clear the selection and show a toast.
Acceptance. Refreshing the page and picking a session restores the conversation; a continued session keeps its context; empty list shows a first-chat prompt.
Prompt: Read docs/00-rules.md and Stage F8 of docs/08-implementation-roadmap.md. Implement only that stage.
Stage F9: Format-aware practice (true/false, short answer, long answer) [COMPLETED]
Purpose. Practice only supports multiple choice. The backend also generates true/false, short-answer and long-answer questions.
Endpoints. POST /courses/:id/ai/practice/formats/generate (Q): topic_id, document_id, question_type (mcq, true_false, short_answer, long_answer), number_of_questions (1 to 20), difficulty. POST .../practice/formats/sessions: question_ids (1 to 50, unique), topic_id optional. POST .../practice/formats/sessions/:sessionId/attempts: question_id plus exactly one of selected_option_id or response_text (up to 20,000 chars), response_time_seconds optional.
Objective formats (MCQ, true/false) are graded at once. Written formats are not auto-graded: the attempt is saved with grading_status: pending_review and the response reveals expected_answer, answer_rubric and max_marks for self-assessment. Accuracy counts graded answers only. This endpoint has no idempotency key, so disable the generate button while the request runs.
Contract source (read first). app/api/practice.py and app/services/practice_service.py in the AI service: question fields returned by the list endpoint (check that question_type is present), and the exact attempt response.
Keep. The existing MCQ flow stays as it is. Use the format endpoints only when the chosen type is not mcq.
Change. constants.js, schemas.js, services/practice.service.js, PracticeSetupForm.jsx, PracticeQuestionCard.jsx, PracticeQuestionBank.jsx, PracticeSessionRunner.jsx, PracticeSessionResults.jsx. Create. hooks/useGenerateFormatQuestions.js, hooks/useSubmitFormatAttempt.js, components/WrittenAnswerInput.jsx, components/ModelAnswerPanel.jsx.
Behaviour.
Question type selector in the setup form. The bank can filter by type and shows each question type as a badge. The bank must not show explanations or correct answers before the student answers, even though the list response contains the explanation.
True/false renders two options. Written types render a textarea with a character counter and a Submit button. Track time spent per question.
After a written submit show a Compare with the model answer panel: expected answer, rubric as a list, max marks, and the note This answer is not auto-graded. Judge it yourself using the rubric. Do not invent a save-score feature; none exists.
The results screen reports graded accuracy separately from the count of answers pending self-review.
Split point. 9A setup, generation and bank; 9B runner, written answers and results.
Prompt: Read docs/00-rules.md and Stage F9 of docs/08-implementation-roadmap.md. Do 9A, report, then 9B only if context remains.
Stage F10: Past-paper practice and branch practice [COMPLETED]
Purpose. Two more practice modes exist in the backend: answering real past-paper questions, and practising a whole syllabus branch.
Past-paper endpoints. GET /courses/:id/ai/practice/past-paper/questions?topic_id=&limit= (1 to 100, reviewed questions only). POST .../past-paper/sessions: question_ids (1 to 50), topic_id optional; unreviewed questions are rejected. POST .../past-paper/sessions/:sessionId/attempts: question_id, response_text (1 to 20,000), response_time_seconds optional. Answers are saved but not marked; the response says marking_status: needs_review. The session completes when every question has an answer.
Branch endpoint. POST /courses/:id/ai/practice/topics/:topicId/branch-session: max_questions_per_topic (1 to 20, default 5), max_total_questions (1 to 50, default 50). Returns algorithm (Depth-First Search), topic_coverage[] with depth, and the questions. It fails when the branch has no generated questions. Answer branch questions with the normal MCQ attempt endpoint.
Contract source (read first). past_paper_practice_service.py and the branch function in practice_service.py (AI service) for the exact session id key and response shapes.
Change. PracticePage.jsx (mode switch: Generated, Past papers, Branch), services/practice.service.js, constants.js, syllabus/components/TopicDetailsPanel.jsx (button Practise this branch). Create. components/PastPaperPracticeList.jsx, components/PastPaperAnswerCard.jsx, components/BranchCoveragePanel.jsx, hooks/usePastPaperQuestions.js, hooks/useStartPastPaperSession.js, hooks/useStartBranchSession.js.
Behaviour.
Past-paper list shows year, question number, marks, page and mapped topics, with a topic filter and a selection limit of 50. If none are reviewed, show an empty state linking to the Past papers tab: Review questions there to unlock this mode.
Answers use a textarea, and the confirmation says Saved. This answer is not marked.
Branch coverage panel lists topics indented by depth with question counts, and a note that the order is depth-first. If the backend reports no generated questions, offer a button that goes to question generation for that topic.
Acceptance. Each mode can be started, completed and left; unreviewed questions never appear in the past-paper list.
Split point. 10A past-paper mode, 10B branch mode.
Prompt: Read docs/00-rules.md and Stage F10 of docs/08-implementation-roadmap.md. Do 10A, report, then 10B only if context remains.
Stage F11: Practice feedback, session report, attempt history and mistake review
Purpose. The answer response carries a source reference and a follow-up action after a wrong answer, a report endpoint summarises the session, and the backend stores every attempt. The frontend shows none of this.
Endpoints.
Answer result (already returned by the existing attempt call): is_correct, correct_option, explanation, source (document and pages), mistake_follow_up (null when correct, otherwise topic_id, action: revise_topic, title, description, recommended_next_step) and progress (answered, total, correct, accuracy_percentage, completed).
POST /courses/:id/ai/practice/sessions/:sessionId/report (no body): score (answered, correct, incorrect, unanswered, accuracy, average response time), per-topic breakdown, incorrect questions with source pages, follow-up revision tasks. MCQ sessions only. This endpoint has no backend test, so verify the real response.
GET /courses/:id/practice/attempts?page=&limit= (limit up to 100) and GET /courses/:id/practice/incorrect: every answered question with question, topic, selected versus correct option and time, paginated. MCQ attempts only.
Contract source (read first). The report function in practice_service.py (AI service) and practiceHistory.repository.js (backend).
Change. PracticePage.jsx, PracticeSessionRunner.jsx, PracticeSessionResults.jsx, services/practice.service.js, practiceKeys.js. Create. components/MistakeFollowUpCard.jsx, components/SessionReportPanel.jsx, components/AttemptHistoryList.jsx, components/IncorrectReviewList.jsx, hooks/useSessionReport.js, hooks/usePracticeHistory.js.
Behaviour.
After a wrong answer show the follow-up card with the source (See pages 12 to 14 of <document> linking to the Documents tab) and two buttons: open the topic in the Syllabus tab, and practise another question of the same topic.
On session completion call the report once and render score tiles, a per-topic table, the incorrect list and revision tasks. Show a skeleton while loading and a retry on error.
Add History and Mistakes sections to the practice page with pagination (reuse components/shared/Pagination.jsx). Mistakes has a button Practise these again that starts a normal MCQ session from the listed question ids (maximum 50).
For format and past-paper sessions the report endpoint does not apply. Build a local summary from the attempt responses and label it as such.
Split point. 11A feedback and report; 11B history and mistakes.
Prompt: Read docs/00-rules.md and Stage F11 of docs/08-implementation-roadmap.md. Do 11A, report, then 11B only if context remains.
Stage F12: Study plan upgrades and activity timeline
Purpose. The plan screen shows items only. The backend gives task types, durations, feasibility, skip and reschedule, and a merged activity history.
Endpoints.
POST /courses/:id/ai/agents/study-plan/generate: needs a future exam_date; the daily budget comes from the course hours_per_day (default 2). Each topic yields up to three tasks: review (20 min), solve (30 min) and revisit_mistakes (15 min, only if mistakes exist), packed day by day and never on or after exam day. The response includes feasibility with is_feasible, warning, unscheduled_tasks. A new plan archives the old one only after it succeeds.
POST .../study-plan/current: the active plan.
POST .../study-plan/complete: { item_id }.
PATCH .../study-plan/items/:itemId: { status } (pending, done, skipped, rescheduled) plus planned_date (YYYY-MM-DD) which is required when rescheduling. A past date is rejected.
GET .../activity-history?limit= (1 to 100, default 30): practice sessions and completed tasks merged, newest first.
All agent endpoints require the course owner. Admins receive 404.
Contract source (read first). stage6_service.py (plan item fields) in the AI service and ai.activity.repository.js (activity entry shape) in the backend.
Change. StudyPlanTimeline.jsx, StudyPlanHeader.jsx, StudyPlanEmptyState.jsx, StudyPlanPage.jsx, services/studyPlan.service.js, studyPlanKeys.js, constants.js, hooks/useCompletePlanItem.js. Create. components/PlanItemActions.jsx, components/FeasibilityBanner.jsx, components/ActivityTimeline.jsx, hooks/useUpdatePlanItem.js, hooks/useActivityHistory.js.
Behaviour.
Each item shows a task-type badge (Review, Solve, Revisit mistakes), estimated minutes via formatMinutes, and its topic. Group by day with a daily total.
Item menu: Done, Skip, Reschedule (date input with min set to today) and Undo (back to pending). Use the PATCH endpoint for every change and invalidate the plan query on success.
When is_feasible is false show a warning banner with the backend text, the number of unscheduled tasks and a button that opens the course edit form so the student can raise hours per day.
With no exam date show an empty state that links to course settings. Confirm before generating a new plan, since the current one will be archived.
A second tab, Activity, shows the timeline with icons for practice and task entries.
Split point. 12A item actions and feasibility; 12B activity timeline.
Prompt: Read docs/00-rules.md and Stage F12 of docs/08-implementation-roadmap.md. Do 12A, report, then 12B only if context remains.
Stage F13: Course dashboard integration
Purpose. GET /courses/:id/ai/agents/course-dashboard returns a ready-made course summary (coverage, mastery, task progress, practice performance, per-topic detail) that the frontend never calls.
Contract source (read first). The course-dashboard function in stage6_service.py or its repository (AI service) for the exact fields.
Create. features/courses/services/courseDashboard.service.js, hooks/useCourseDashboard.js, components/CourseMasteryCard.jsx, components/CourseTaskProgressCard.jsx, components/CoursePracticeCard.jsx. Change. components/CourseOverview.jsx, pages/CourseOverviewPage.jsx.
Behaviour.
Mastery distribution with the database levels: Strong at 80 percent or more, Developing 50 to 79, Weak below 50, Not Yet Assessed with no attempts. Use Bootstrap progress bars and text labels (no new chart package).
Task progress (done versus total plan items), practice performance, and a sortable per-topic table linking to the Syllabus and Practice tabs.
Each card has its own loading, error and empty state, so one failing call does not blank the overview. A course with no data shows a call to action to upload a syllabus and start practice.
Acceptance. The overview renders for a new empty course and for a course with data without errors.
Prompt: Read docs/00-rules.md and Stage F13 of docs/08-implementation-roadmap.md. Implement only that stage.
Stage F14: Insights A: priority ranking, topic evidence and paper insights
Purpose. Tell the student which topics matter most and why. Only topic-stats is shown today.
Endpoints (all course owner only, GET).
/courses/:courseId/priority: ranked topics with priority_score, priority_level (high at 70 or more, medium at 40 or more, otherwise low) and a factor breakdown. Formula: 100 times (frequency x w1 + marks x w2 + syllabus x w3 + mastery x w4); defaults 0.40, 0.25, 0.20, 0.15.
/courses/:courseId/topics/:topicId/evidence: which past papers and questions mention the topic, with marks and pages, plus frequency and a data-sufficiency warning.
/courses/:courseId/paper-insights: per topic question count, papers, years and, only when reliable, frequency percent, often_examined flag and marks total, average and highest.
Reliability rule. Percentages and marks are withheld until the course has at least 2 ready past papers. Below that only counts come back with a warning. Always show that warning. Never hide it and never compute percentages locally.
Contract source (read first). The analytics router and service in the AI service and analytics.service.js in the backend.
Restructure. Turn features/analytics/pages/TopicInsightsPage.jsx into a page with sub-views (Overview, Priority, Paper insights; later Coverage, Gaps, Knowledge map) driven by a ?view= query parameter, keeping the existing overview unchanged as the default.
Create. services/priority.service.js, hooks/usePriority.js, hooks/useTopicEvidence.js, hooks/usePaperInsights.js, components/InsightsViewTabs.jsx, components/PriorityTable.jsx, components/PriorityFactorBreakdown.jsx, components/TopicEvidenceDrawer.jsx, components/PaperInsightsTable.jsx. Add keys to topicInsightsKeys.js.
Behaviour. Priority table with level badge (text plus colour), score bar and an expandable factor breakdown showing each factor value and its weight. Row click opens the evidence drawer. Reuse TopicFrequencyNotice.jsx for the reliability warning.
Split point. 14A priority and tabs; 14B evidence and paper insights.
Prompt: Read docs/00-rules.md and Stage F14 of docs/08-implementation-roadmap.md. Do 14A, report, then 14B only if context remains.
Stage F15: Insights B: coverage, gaps and material linking
Purpose. Show where the student's own material and practice are thin, and let them link lecture passages to topics.
Endpoints.
GET /courses/:courseId/coverage: per topic no_material (0 links), thin (1 to 2), enough (3 or more).
GET /courses/:courseId/gaps: gap items with gap_type, severity, reason and a recommended action. Known types: no_material, thin_material, material_but_no_practice, often_examined_but_weak, never_assessed and a past-paper-based gap. Render any unknown type with a generic style and the backend reason text.
GET /courses/:courseId/topics/:topicId/material/suggestions?limit= (1 to 50): lecture passages ranked by similarity (threshold 0.55).
POST /courses/:courseId/topics/:topicId/material: { chunk_id, method: manual or ai, similarity 0 to 1 optional }. There is no endpoint to list or remove links, so do not build unlink.
Suggestions and linking are lightly tested in the backend, so handle empty and error responses gracefully and log surprises in 06-backend-issues.md.
Create. hooks/useCoverage.js, hooks/useGaps.js, hooks/useMaterialSuggestions.js, hooks/useLinkMaterial.js, components/CoverageTable.jsx, components/GapList.jsx, components/GapActionButton.jsx, components/MaterialLinkDrawer.jsx. Add views and keys to the insights page and key factory.
Behaviour.
Coverage shows a chip per level with counts, filterable. Gaps sort by severity. The action button routes to the right screen: no or thin material goes to Documents, material but no practice or often examined but weak goes to Practice with the topic preselected (use a ?topic= query parameter that the practice setup reads), never assessed goes to Practice.
Material drawer lists suggestions with excerpt, document title, page and similarity percent. Accept sends method: 'ai' with the similarity; a manual pick sends method: 'manual'. On success invalidate coverage and gaps.
Split point. 15A coverage and gaps; 15B linking drawer.
Prompt: Read docs/00-rules.md and Stage F15 of docs/08-implementation-roadmap.md. Do 15A, report, then 15B only if context remains.
Stage F16: Insights C: knowledge map and priority weights
Purpose. A single table that joins lecture material, past questions, practice and mastery per topic, plus adjustable ranking weights.
Endpoints.
GET /courses/:courseId/knowledge-map: one row per topic combining passages, past questions, practice questions and mastery, with totals.
GET /courses/:courseId/knowledge-map/topics/:topicId?limit= (1 to 100, default 20): everything linked to the topic, with sources.
GET /courses/:courseId/priority/weights: current weights and descriptions.
PUT /courses/:courseId/priority/weights: frequency, marks, syllabus_weight, mastery, each 0 to 1, all four required. The server normalises them to sum to 1. This call fails in the browser until Stage B2 is applied.
Create. hooks/useKnowledgeMap.js, hooks/useTopicKnowledge.js, hooks/usePriorityWeights.js, hooks/useSavePriorityWeights.js, components/KnowledgeMapTable.jsx, components/TopicKnowledgeDrawer.jsx, components/PriorityWeightsPanel.jsx. Add ENABLE_WEIGHT_EDITING to features/analytics/constants.js, set to false.
Behaviour.
Knowledge map table with a totals row, sortable columns and a drawer for one topic's linked items and sources.
Weights panel: four sliders, a live preview of the normalised percentages, and Reset to defaults (0.40, 0.25, 0.20, 0.15). Save is shown only when ENABLE_WEIGHT_EDITING is true. Otherwise the panel is read-only with the note that saving needs a backend update. After saving invalidate the priority queries.
Acceptance. The map renders for empty and populated courses. The owner flips the flag after B2 and the save works.
Prompt: Read docs/00-rules.md and Stage F16 of docs/08-implementation-roadmap.md. Implement only that stage.
Stage F17: Admin: suspend and restore, jobs monitor, real health
Purpose. Admins can list users but cannot act on them, cannot see failing processing jobs, and the health widget always says healthy.
Endpoints.
GET /admin/users: includes account_status, suspension info and last_sign_in_at.
POST /admin/users/:id/suspend with optional { reason } (up to 500 chars) and POST /admin/users/:id/restore. Both are idempotent. The backend refuses to suspend admins or yourself.
GET /admin/jobs: processing monitor with job counts by status, recent failures and the oldest queued job.
GET /health/full (no auth): 200 healthy or 503 degraded, with checks for API, database and the AI service (which checks its database, a worker heartbeat no older than 60 seconds and the Gemini key).
The report flags a known issue with suspension enforcement. Test it manually once and log the result.
Contract source (read first). admin.processing.repository.js, admin.service.js and health.controller.js in the backend.
Change. features/admin/components/UsersTable.jsx, RecentUsersCard.jsx, services/admin.service.js, hooks/usePlatformHealth.js, constants/routes.js, constants/navigation.js, app/router.jsx. Create. hooks/useSuspendUser.js, hooks/useRestoreUser.js, components/SuspendUserModal.jsx, hooks/useProcessingJobs.js, pages/AdminJobsPage.jsx, components/JobsSummary.jsx.
Behaviour.
Users table gets a status badge and a row action: Suspend (modal with optional reason) or Restore. Hide the action for admin rows and the signed-in admin.
Jobs page at /admin/jobs: counts by status, a recent failures list and the oldest queued job age, with auto refresh every 30 seconds.
usePlatformHealth calls /health/full and treats a 503 response body as data (set validateStatus for that call). Show each service from the response. Never show healthy unless the response says so.
Split point. 17A users; 17B jobs and health.
Prompt: Read docs/00-rules.md and Stage F17 of docs/08-implementation-roadmap.md. Do 17A, report, then 17B only if context remains.
Stage F18: Quota experience, regression pass and polish
Purpose. Make the daily AI limit visible and consistent, then verify the whole app.
Quota-metered actions. Chat message, MCQ generate, format generate, document upload, document retry and extraction retry.
Work.
Create components/shared/AiQuotaBadge.jsx using useAiQuota from F0. Show it in the navbar and on the chat, practice and documents screens when a value exists: AI requests left today: N. Use warning styling below 10. At 0 disable the metered buttons with a tooltip. If B2 is not applied the value stays null and nothing is shown.
Replace every remaining AI error toast with getAiErrorMessage.
Regression checklist: open every route and tab for a new empty course and for a course with data; login, logout and refresh; role guards for admin pages; 360 px wide layout; keyboard focus and labels; no information conveyed by colour alone; empty, loading and error states reachable.
Final docs: update 02-api-contract.md with every endpoint now used, tick all stages in 04-stage-map.md, summarise in 05-progress-log.md, and list open items in 06-backend-issues.md.
Run npm run lint and npm run build and report results.
Prompt: Read docs/00-rules.md and Stage F18 of docs/08-implementation-roadmap.md. Do the five listed items and report honestly what you could not test.
Appendix A: Endpoint coverage matrix
Area
Endpoints
Status
Auth
register, login, refresh, logout, GET me
Built
Auth
PATCH me (full fields), DELETE me
F2
Auth
forgot-password, reset-password
F1, B1
Courses
list, create, get, update, delete
Built; hours_per_day in F3
Documents
upload, list, get, download, retry, delete
Built
Documents
extraction retry
F5
Topics and prerequisites
7 endpoints
Built; review UX in F6
Past questions
6 endpoints
Built; review UX in F6
Notifications
list, mark read
F4
Admin
stats, users, courses
Built
Admin
suspend, restore, jobs
Built (F17)
Health
/health/full
Built (F17)
Chat
send
Built; options in F7
Chat
session list, session detail
F8
Practice (MCQ)
generate, questions, sessions, attempts
Built; feedback in F11
Practice (MCQ)
session report
F11
Practice formats
generate, sessions, attempts
F9
Past-paper practice
questions, sessions, attempts
F10
Branch practice
branch-session
F10
Practice history
attempts, incorrect
F11
Topic stats
topic-stats
Built
Activity
activity-history
Built (F12)
Agents
dashboard, prerequisites, subtree
Built
Agents
course-dashboard
Built (F13)
Study plan
generate, current, complete
Built
Study plan
PATCH item (skip, reschedule, undo)
Built (F12)
Quiz Duel
start, answer
Built
Analytics
priority, evidence, paper-insights
Built (F14)
Analytics
coverage, gaps, material suggestions, material link
Built (F15)
Analytics
knowledge-map (2), priority weights GET and PUT
Built (F16; PUT gated behind ENABLE_WEIGHT_EDITING until B2)
Appendix B: Decisions and manual steps for the project owner
Supabase dashboard: change the Reset Password email template as described in Stage B1 and set the Site URL. Without it, password recovery cannot work.
Approve or decline Stage B2. Declining leaves the quota display and priority weight saving unavailable, and everything else is unaffected.
Decide the language options for preferred_language (Stage F2). The backend accepts any 2 to 30 character string.
Keep VITE_API_URL pointing at the Node backend only.
Run stages in order, and review each stage's file list before starting the next.
Appendix C: Limits of this review and tips for the coding agent
Nothing was built, linted or run. Endpoint paths, request rules and most response fields were checked against the route files, validation schemas and AI service source. Where a response shape could not be confirmed, the stage names a contract source file to read first. Trust the code over this document.
Several backend endpoints have no automated test (practice report, format practice, past-paper practice, branch practice, activity history, course dashboard, prerequisite and subtree paths). Expect small mismatches and log them in 06-backend-issues.md.
Keep each session small: read the stage, read only the named files, copy a sibling feature for structure, finish one split point, run lint and build, report. If the model starts to lose track, stop at the nearest split point and continue in a new session.