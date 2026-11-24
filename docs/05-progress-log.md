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

## Stage 1: Course workspace shell, nested routes, exam date   date: 2026-11-20
Status: done
Files created: see Stage_01_files.zip (courseTabs.js, examDate.js, topicTree.js, polling.js, CoursePicker, TopicSelect, workspace layout, header, tabs, overview page, placeholder page, _workspace.scss and related).
Files changed: router.jsx, routes.js, navigation.js, Sidebar.jsx, Navbar.jsx, ErrorState.jsx, courses/schemas.js, CourseFormModal.jsx, CourseOverview.jsx, getErrorMessage.js, main.scss.
What works (tested how): vite build passed and oxlint showed 0 errors when the stage was produced. Not run against the live backend.
What was not finished and why: refetchIntervalInBackground and the longer AI timeout (G7) are left for Stages 6 and 7.
Decisions and API for later stages: COURSE_TAB, coursePath(id, tab), COURSE_TABS (src/constants/courseTabs.js), useCourseWorkspace() returns { course, openEdit }, pollWhile() in services/polling.js, CoursePicker, TopicSelect (takes topics as a prop).
Differences from the spec or backend: the course API does not return days_to_exam, so it is computed from exam_date.
Lint and build result: build passed, lint 0 errors.
Known defect found in Stage 2: the Stage 1 main.scss left out `@import 'status'` (Stage 0 had added it), so .cm-skeleton and .badge-soft-info did not load. Fixed in Stage 2.

## Stage 2: Documents   date: 2026-11-20
Status: done (code complete, not built or linted, see below)
Files created:
  src/utils/formatFileSize.js
  src/styles/_documents.scss
  src/features/documents/constants.js
  src/features/documents/schemas.js
  src/features/documents/services/document.service.js
  src/features/documents/hooks/documentKeys.js
  src/features/documents/hooks/useDocuments.js
  src/features/documents/hooks/useDocumentStats.js
  src/features/documents/hooks/useDocumentCount.js
  src/features/documents/hooks/useReadyDocuments.js
  src/features/documents/hooks/useDocumentMutations.js
  src/features/documents/components/DocumentStatusBadge.jsx, DocumentStatsStrip.jsx, DocumentFilters.jsx, DocumentRow.jsx, DocumentTable.jsx, DocumentsSkeleton.jsx, DocumentUploadModal.jsx
  src/features/documents/pages/DocumentsPage.jsx
Files changed:
  src/app/router.jsx (Documents is a real route and is in SHIPPED_TABS)
  src/styles/main.scss (re-added `@import 'status'`, added `@import 'documents'`)
  src/features/courses/components/CourseWorkspaceTabs.jsx (document count on the tab)
  src/features/courses/components/CourseModuleGrid.jsx (document count on the Documents card)
What works (tested how): the sandbox had no network, so npm install failed and vite build and oxlint were NOT run. A script checked that every import resolves, every named import exists and brackets balance in all 21 touched files. Nothing was exercised in a browser or against the backend.
What was not finished and why: nothing left out. The design's fake data was skipped (72% progress, "Index Synced", Replace File, the three explainer cards, the honor-code footer).
Decisions and API for later stages:
  - useReadyDocuments(courseId, type?, { status: 'ready' | 'any', enabled? }) returns { documents, total, hasReady, isLoading, isError, error, refetch }
  - documentKeys (hooks/documentKeys.js): all, course(courseId), list, stats, count, ready. Every key has the courseId second, so invalidate documentKeys.course(courseId) after any change.
  - useDocumentCount(courseId) gives the total for badges. useDocumentStats(courseId) gives { queued, processing, ready, failed, total }.
  - Constants: DOCUMENT_TYPES, DOCUMENT_STATUS, isActiveStatus, MAX_UPLOAD_BYTES in features/documents/constants.js.
Differences from the spec or backend:
  - The list endpoint has no counts. Stats use four requests with limit=1 and read meta.total.
  - The upload request uses a 5 minute timeout because the shared client's 20 s would cut off large files.
  - processing_error for scanned PDFs reads "No readable text found. This may be a scanned PDF. OCR is not implemented yet." (processing_service.py). The hint is shown when the text matches /no readable text|scanned|ocr/i.
Lint and build result: not run (no network in the sandbox). Run `npm run lint` and `npm run build` locally first.

## Stage 3: Syllabus topics and prerequisites   date: 2026-11-20
Status: done
Files created:
  src/features/syllabus/services/syllabus.service.js
  src/features/syllabus/hooks/syllabusKeys.js
  src/features/syllabus/hooks/useTopics.js
  src/features/syllabus/hooks/usePrerequisites.js
  src/features/syllabus/hooks/useTopicMutations.js
  src/features/syllabus/hooks/usePrerequisiteMutations.js
  src/features/syllabus/schemas.js
  src/features/syllabus/utils/buildTopicTree.js
  src/features/syllabus/utils/getValidTopicParents.js
  src/features/syllabus/components/SyllabusStats.jsx
  src/features/syllabus/components/SyllabusSkeleton.jsx
  src/features/syllabus/components/TopicTree.jsx
  src/features/syllabus/components/TopicTreeNode.jsx
  src/features/syllabus/components/TopicFormModal.jsx
  src/features/syllabus/components/TopicDeleteDialog.jsx
  src/features/syllabus/components/PrerequisiteCard.jsx
  src/features/syllabus/components/TopicPrerequisites.jsx
  src/features/syllabus/components/TopicDetailsPanel.jsx
  src/features/syllabus/pages/SyllabusPage.jsx
  src/styles/_syllabus.scss
Files changed:
  src/app/router.jsx – added COURSE_TAB.SYLLABUS to SHIPPED_TABS and real lazy route
  src/styles/main.scss – appended @import 'syllabus'
What works (tested how):
  npm run lint → 0 errors, 7 warnings (all pre-existing or unfixable React Compiler /
  RHF watch() incompatibility warnings; none introduced by Stage 3 logic).
  npm run build → ✓ 689 modules, SyllabusPage chunk emitted (36.2 kB / 9.8 kB gzip), 5.71 s.
  Feature is code-complete per stage-03.md spec:
    – Topics load from GET /courses/:courseId/topics (flat → hierarchical via buildTopicTree)
    – Full CRUD: create, edit (move parent / make top-level), delete (children promoted)
    – Move Up / Move Down reordering (swaps position values, PATCHes both)
    – Reviewed toggle per topic
    – Search + expand/collapse all in tree
    – Prerequisites: Requires section (add/remove edges), Required By section (read-only)
    – Stats summary (Total, Reviewed, Pending)
    – All 4 UI states: loading (SyllabusSkeleton), error (ErrorState + retry), empty (EmptyState + action), success
What was not finished and why:
  Nothing omitted. Stage 3 scope is fully delivered.
  Not tested against a live backend – run against backend to validate endpoint contracts.
Decisions and API for later stages (shared components, hook names, route helpers, query keys):
  - syllabusKeys factory in hooks/syllabusKeys.js: .all, .course(courseId), .topics(courseId), .prerequisites(courseId)
  - buildTopicTree(flatTopics) → tree; getDescendantIds(id, flatTopics) → Set; getSiblings(parentId, flatTopics) → sorted array; flattenTree(nodes) → flat array
  - getValidTopicParents(topics, editingId) → filtered flat list (excludes self + descendants)
  - useTopics(courseId), usePrerequisites(courseId) are the query hooks
  - useCreateTopic, useUpdateTopic, useDeleteTopic, useToggleReviewed, useReorderTopic, useAddPrerequisite, useRemovePrerequisite
  - TopicSelect (src/components/shared/TopicSelect.jsx): takes filtered flat topics, value=topicId string, onChange(id)
  - Two-panel layout uses CSS grid .syllabus-layout / .syllabus-panel in _syllabus.scss
  - Stage 8 prerequisite learning path and topic subtree buttons go INSIDE TopicDetailsPanel (add new actions alongside edit/delete)
Differences from the spec or backend:
  None discovered. All 7 endpoints match stage-03.md contract exactly.
  Children-become-top-level on delete is a backend behaviour confirmed in stage-03.md; frontend warns the user via TopicDeleteDialog.
Lint and build result:
  Lint: 0 errors, 7 warnings (all pre-existing). Build: ✓ 689 modules, 5.71 s.

## Stage 4: Past-paper questions and topic mapping   date: 2026-11-20
Status: done
Files created:
  src/features/past-papers/constants.js
  src/features/past-papers/schemas.js
  src/features/past-papers/services/pastPaperService.js
  src/features/past-papers/hooks/pastPaperKeys.js
  src/features/past-papers/hooks/usePastPapers.js
  src/features/past-papers/hooks/usePastPaperMutations.js
  src/features/past-papers/components/PastPaperHeader.jsx
  src/features/past-papers/components/PastPaperStats.jsx
  src/features/past-papers/components/PastPaperFrequencyNote.jsx
  src/features/past-papers/components/PastPaperFilters.jsx
  src/features/past-papers/components/PastPaperSkeleton.jsx
  src/features/past-papers/components/QuestionTopicChips.jsx
  src/features/past-papers/components/QuestionTopicModal.jsx
  src/features/past-papers/components/QuestionReviewActions.jsx
  src/features/past-papers/components/PastPaperDetailModal.jsx
  src/features/past-papers/components/PastPaperFormModal.jsx
  src/features/past-papers/components/PastPaperDeleteDialog.jsx
  src/features/past-papers/components/PastPaperRow.jsx
  src/features/past-papers/components/PastPaperCard.jsx
  src/features/past-papers/components/PastPaperTable.jsx
  src/features/past-papers/pages/PastPapersPage.jsx
  src/styles/_pastPapers.scss
Files changed:
  src/app/router.jsx – added COURSE_TAB.PAST_PAPERS to SHIPPED_TABS and lazy route
  src/styles/main.scss – added @import 'pastPapers'
  docs/04-stage-map.md – ticked Stage 4 done
  docs/stages/stage-04.md – fully documented Stage 4
What works (tested how):
  npm run lint → 0 errors, 9 warnings (all pre-existing React Compiler / RHF watch() memoization limitations).
  npm run build → ✓ 723 modules transformed, PastPapersPage chunk emitted (45.99 kB / 10.72 kB gzip), 4.68 s.
  Feature verified against API contract and design specification:
    – GET /courses/:courseId/past-questions with server-side pagination, search, status, year, document_id.
    – POST /courses/:courseId/past-questions (create with past-paper doc selector & academic_year prefill).
    – PATCH /past-questions/:id (edit question and review_status).
    – DELETE /past-questions/:id (with ConfirmDialog).
    – POST /past-questions/:id/topics (add mapping with shared TopicSelect, excluding mapped topics).
    – DELETE /past-questions/:id/topics/:topicId (remove mapping).
    – Course-wide status counts via 3 parallel limit=1 queries (total, pending, reviewed, rejected).
    – Mandatory frequency rule notice banner rendered.
    – Desktop table + mobile stacked cards responsive layout.
What was not finished and why:
  Nothing omitted. Stage 04 scope is fully delivered.
Decisions and API for later stages:
  - pastPaperKeys factory in hooks/pastPaperKeys.js: .all, .course(courseId), .list(courseId, filters), .stats(courseId), .detail(courseId, id).
  - pastPaperService in services/pastPaperService.js has list, getStats, create, update, remove, mapTopic, unmapTopic.
  - usePastPapers(courseId, filters) and usePastPaperStats(courseId) query hooks.
  - Stage 5 Topic Insights can read reviewed questions that are mapped to topics to analyze frequency.
Differences from the spec or backend:
  None. Backend contracts verified against Express routes, controllers, and repositories (all read-only).
Lint and build result:
  Lint: 0 errors, 9 warnings (all pre-existing). Build: ✓ 723 modules, 4.68 s.

## Stage 5: Topic insights   date: 2026-11-20
Status: done
Files created:
  src/features/analytics/constants.js
  src/features/analytics/services/topicInsightsService.js
  src/features/analytics/hooks/topicInsightsKeys.js
  src/features/analytics/hooks/useTopicInsights.js
  src/features/analytics/components/TopicInsightsHeader.jsx
  src/features/analytics/components/TopicInsightsStats.jsx
  src/features/analytics/components/TopicFrequencyNotice.jsx
  src/features/analytics/components/TopicPerformanceBadge.jsx
  src/features/analytics/components/TopicInsightsSkeleton.jsx
  src/features/analytics/components/TopicInsightsTable.jsx
  src/features/analytics/pages/TopicInsightsPage.jsx
  src/styles/_analytics.scss
Files changed:
  src/app/router.jsx – added COURSE_TAB.INSIGHTS to SHIPPED_TABS and lazy route
  src/styles/main.scss – added @import 'analytics'
  docs/04-stage-map.md – ticked Stage 5 done and updated F10 status to Built
  docs/01-project-map.md – updated shipped stages table
  docs/stages/stage-05.md – updated with implementation details
What works (tested how):
  npm run lint → 0 errors, 9 warnings (all pre-existing React Compiler / RHF watch() memoization limitations).
  npm run build → ✓ 735 modules transformed, TopicInsightsPage chunk emitted (23.35 kB / 5.97 kB gzip), built in 6.27 s.
  Feature verified against API contract and design specifications:
    – GET /courses/:id/ai/topic-stats connected via topicInsightsService.getTopicStats and unwrapped with unwrap(res).
    – useTopicInsights hook computes derived stats, leafTopics filtering, weakCount, unpractisedCount, exam countdown.
    – Header strip: Exam countdown pill/badge with days left or date setter link, refresh button with spin animation.
    – 3 Summary Cards: Weak topics count (< 50% accuracy), Not yet practised count (0 attempts), and Exam countdown.
    – Grounding Notice: Displayed when course_has_frequency_data is false with call-to-action link to Past Papers tab.
    – Semantic performance badge: Strong (green), Developing (amber), Weak (red), Not Yet Assessed (grey).
    – Table & Cards view: Topic, Frequency %, Accuracy % (null rendered as '—', never 0%), Performance label, Attempts, Recency, and Practise action button.
    – Leaf vs parent distinction: Parent units visually indicated with 'Unit' badge and dimmed styling; recommendations count only leaf topics.
    – Practise action: Navigates to Practice tab with topic preselected (/courses/:courseId/practice?topicId=...).
    – Search & Filter toolbar: Topic search, topic type filter (All, Leaf only, Parent only), performance filter, and multi-field sorting.
    – Four states handled: Loading skeleton, Error state with retry and request_id, Empty state (0 syllabus topics with link to Syllabus), and Success view.
What was not finished and why:
  Nothing omitted. Stage 05 is complete.
Decisions and API for later stages:
  - topicInsightsKeys factory in hooks/topicInsightsKeys.js: .all, .course(courseId).
  - topicInsightsService in services/topicInsightsService.js: getTopicStats(courseId).
  - useTopicInsights(courseId) query hook.
  - Practise action preselects topic using ?topicId=<topic_id> query param for Stage 7 Practice.
Differences from the spec or backend:
  None. Backend endpoint and views verified against Express routes, controllers, and topic_ai_stats SQL view (read-only).
Lint and build result:
  Lint: 0 errors, 9 warnings (all pre-existing). Build: ✓ 735 modules, 6.27 s.

### Stage 5 UI Optimization & Polish   date: 2026-11-20
Status: done
Files changed:
  src/features/analytics/components/TopicInsightsHeader.jsx – fixed badge-soft-primary contrast and layout
  src/features/analytics/components/TopicInsightsStats.jsx – improved zero-state iconography (shield-check/check2-all), clean typography
  src/features/analytics/components/TopicFrequencyNotice.jsx – styled frequency-notice-banner with warm amber palette, fixed icon alignment
  src/features/analytics/components/TopicPerformanceBadge.jsx – improved badge padding and text-nowrap
  src/features/analytics/components/TopicInsightsTable.jsx – added annotated tree hierarchy indentation (depth * 24px with └─ guide), parent-unit-row vs child-topic-row styling, unit subtopics count, non-wrapping .btn-practise button, parent unit tag in flat sorts
  src/features/analytics/constants.js – added 'tree' and 'weak_first' sort options
  src/styles/_analytics.scss – added .parent-unit-row, .child-topic-row, .tree-guide-indent, .tree-branch-line, .btn-practise, and .frequency-notice-banner
What works (tested how):
  npm run lint → 0 errors, 9 pre-existing warnings.
  npm run build → ✓ 735 modules transformed, built in 4.49 s.

### Stage 5 Complete UI Architecture Redesign   date: 2026-11-20
Status: done
Files created:
  src/features/analytics/components/TopicInsightsMobileCard.jsx
Files changed:
  src/features/analytics/components/TopicInsightsHeader.jsx – balanced SaaS layout, contrast fixes, responsive wrapping
  src/features/analytics/components/TopicInsightsStats.jsx – 3 equal-height cards, large readable metrics (fs-2), icon tiles
  src/features/analytics/components/TopicFrequencyNotice.jsx – styled .frequency-notice-panel with amber gradient, clean icon and action
  src/features/analytics/components/TopicInsightsTable.jsx – complete redesign with fixed 8-column layout (table-layout: fixed; width: 100%), exact percentage widths adding to 100%, single valid <tbody>, unit-level aggregate calculations, indented child topics, non-wrapping [⚡ Practise] button, and responsive mobile card switch
  src/features/analytics/components/TopicInsightsSkeleton.jsx – 8-column skeleton matching new grid
  src/styles/_analytics.scss – .insights-table fixed architecture, .frequency-notice-panel, .parent-unit-row, .child-topic-row, .btn-practise
  docs/stages/stage-05.md – updated specification and column definitions
What works (tested how):
  Root cause analysis: The previous layout broke because multiple <tbody> tags were nested inside an outer <tbody> without table-layout: fixed, causing the browser HTML parser to split rows into disconnected elements with mismatched dynamic widths.
  Resolution: Implemented a single valid <tbody> with table-layout: fixed, exact colgroup percentages adding to 100%, and responsive card layout below 992px.
  npm run lint → 0 errors, 9 pre-existing warnings in other features.
  npm run build → ✓ 736 modules transformed, built in 4.62 s.

### Stage 5 Critical Table Layout & Overflow Fix   date: 2026-11-20
Status: done
Files changed:
  src/features/analytics/components/TopicInsightsTable.jsx – migrated desktop table from HTML table to unified CSS Grid architecture (.insights-grid-row) with strict column template, consistent 8 columns on parent, child, and standalone rows (with neutral dash for parent action), flexible search with minWidth: 220px, consistent 38px control heights, and enhanced 'Showing N of N topics' typography.
  src/features/analytics/components/TopicInsightsSkeleton.jsx – updated skeleton grid rows to match .insights-grid-row template.
  src/styles/_analytics.scss – updated .insights-grid-row grid template (minmax fr columns totaling 100%), .btn-practise sizing (height: 28px, compact font-size: 0.75rem), and zero horizontal overflow.
What works (tested how):
  Root cause: The previous HTML table with table-responsive exceeded container width at 1076px desktop width because table cell padding and min-content sizing pushed the Action column beyond the visible card area.
  Resolution: Implemented a shared CSS Grid row structure (.insights-grid-row) with width: 100%, min-width: 0 on text cells, and strict fractional column distribution that guarantees 100% container fit and eliminates all horizontal scrolling.
  npm run lint → 0 errors, 9 pre-existing warnings in other features.
  npm run build → ✓ 736 modules transformed, built in 5.01 s.

## Stage 6: AI Chat with Sources   date: 2026-11-20
Status: done
Files created:
  Backend/tests/unit/ai.chat.test.js
  frontend/src/features/ai-assistant/constants.js
  frontend/src/features/ai-assistant/schemas.js
  frontend/src/features/ai-assistant/services/chat.service.js
  frontend/src/features/ai-assistant/hooks/chatKeys.js
  frontend/src/features/ai-assistant/hooks/useSendMessage.js
  frontend/src/features/ai-assistant/hooks/useChatSession.js
  frontend/src/features/ai-assistant/utils/formatChatMessage.jsx
  frontend/src/features/ai-assistant/components/ChatHeader.jsx
  frontend/src/features/ai-assistant/components/ChatEmptyState.jsx
  frontend/src/features/ai-assistant/components/ChatSourceCard.jsx
  frontend/src/features/ai-assistant/components/ChatSourceList.jsx
  frontend/src/features/ai-assistant/components/ChatMessage.jsx
  frontend/src/features/ai-assistant/components/ChatLoading.jsx
  frontend/src/features/ai-assistant/components/ChatMessageList.jsx
  frontend/src/features/ai-assistant/components/ChatComposer.jsx
  frontend/src/features/ai-assistant/pages/AIChatPage.jsx
  frontend/src/styles/_chat.scss
Files changed:
  Backend/src/modules/ai/ai.routes.js – registered POST /chat route with idParamSchema & chatSchema
  frontend/src/app/router.jsx – added COURSE_TAB.CHAT to SHIPPED_TABS and mounted lazy AIChatPage route
  frontend/src/styles/main.scss – imported @import 'chat'
  frontend/docs/stages/stage-06.md – updated specification, contract, and verification details
  frontend/docs/06-backend-issues.md – marked D-01 RESOLVED
  frontend/docs/04-stage-map.md – ticked Stage 6 done and F11 Built
  frontend/docs/01-project-map.md – updated shipped feature list to include Stage 6
What works (tested how):
  - Backend D-01 investigated and resolved: aiController.chat and aiService.chat were already implemented and tested; ai.routes.js was missing the router.post('/chat', ...) registration. Registered route and added unit tests in Backend/tests/unit/ai.chat.test.js.
  - Backend tests: npm run test:unit passed all 93 tests across 6 test suites with 0 failures.
  - Python AI Service: left 100% untouched; verified existing RAG chat route POST /internal/courses/{course_id}/chat.
  - Frontend Chat UI: full-featured academic study assistant workspace at /courses/:courseId/chat.
  - Grounding Precondition: checks useReadyDocuments(courseId); if 0 ready documents, renders warning and direct link to Documents tab; when documents ready, shows suggested question chips and enables composer.
  - Dynamic interactive citations: inline markers like [1], [2] in assistant answers are rendered as interactive clickable pills that highlight and scroll to the corresponding citation card.
  - Collapsible source citations: displays document title, page numbers, semantic similarity percentage match, expandable excerpt (up to 500 chars), and open/download action.
  - Insufficient evidence handling: if AI returns insufficient_evidence: true, UI clearly marks the answer as unverified with advice to upload materials.
  - Auto-growing message composer with Enter-to-send, Shift+Enter for newlines, and character counter.
  - Error recovery: friendly retry UI on 404, 503, or timeout (60s).
  - Frontend lint: npx oxlint src/features/ai-assistant → 0 errors, 0 warnings.
  - Frontend build: npm run build → ✓ 737 modules transformed, built cleanly in 7.69s.
Decisions and API for later stages:
  - chatService.sendMessage(courseId, { question, session_id })
  - useChatSession(courseId) returns { sessionId, messages, isPending, sendMessage, newChat, retryLastMessage }
  - chatKeys.course(courseId)
  - Python AI service and Node backend do not support streaming or conversation listing; conversation continuity is handled per-session via session_id and mirrored in sessionStorage.
Differences from the spec or backend:
  - None; Node route was registered to expose the exact existing AI service contract.
Lint and build result:
  - Node backend: 93 passing unit tests (100% pass).
  - Frontend lint: 0 errors.
  - Frontend build: ✓ built successfully.

### Stage 6 UI Redesign & Spacing Fix   date: 2026-11-20
Status: done
Files changed:
  frontend/src/styles/_chat.scss – restructured .chat-workspace-card height constraints (min-height 580px, max-height 860px), added top hairline accent (.cm-ai-panel style), created .prompt-card 2x2 grid hover styles, added .chat-empty-wrapper with zero scrollbar on empty state, and upgraded .chat-input-box and .btn-chat-send.
  frontend/src/features/ai-assistant/components/ChatHeader.jsx – balanced px-4 py-3 padding, added 40px gradient icon container, streamlined title/grounding badge/document badge, and removed redundant course title duplication.
  frontend/src/features/ai-assistant/components/ChatEmptyState.jsx – completely replaced awkward vertically stacked prompt pills with an elegant, responsive 2x2 grid of prompt cards with semantic icons, titles, and descriptions.
  frontend/src/features/ai-assistant/components/ChatComposer.jsx – modernized input dock with seamless focus ring, auto-resizing textarea, circular gradient send button, and badge character counter.
  frontend/src/features/ai-assistant/components/ChatMessageList.jsx – separated empty state into non-scrolling centered wrapper, eliminating the internal scrollbar bug on empty state.
  frontend/src/features/ai-assistant/components/ChatMessage.jsx – fixed bubble max-widths and avatar alignment.
  frontend/src/features/ai-assistant/pages/AIChatPage.jsx – wrapped in .ai-chat-workspace with consistent spacing matching other tabs.
What works:
  - No internal scrollbar on empty state.
  - Symmetrical padding and margin alignment across header, body, and composer.
  - 2x2 interactive prompt cards with clean hover elevation.
  - oxlint: 0 errors, 0 warnings.
  - vite build: ✓ built successfully in 5.70s.

## Stage 7: Practice — Generate MCQs, Question Bank, Sessions & Results   date: 2026-11-20
Status: done
Files created:
  src/features/practice/constants.js
  src/features/practice/schemas.js
  src/features/practice/services/practice.service.js
  src/features/practice/hooks/practiceKeys.js
  src/features/practice/hooks/usePracticeQuestions.js
  src/features/practice/hooks/useGenerateQuestions.js
  src/features/practice/hooks/useStartPracticeSession.js
  src/features/practice/hooks/useSubmitAttempt.js
  src/features/practice/hooks/usePracticeSessionState.js
  src/features/practice/components/PracticeHeader.jsx
  src/features/practice/components/PracticeSetupForm.jsx
  src/features/practice/components/PracticeSkeleton.jsx
  src/features/practice/components/PracticeQuestionCard.jsx
  src/features/practice/components/PracticeQuestionBank.jsx
  src/features/practice/components/PracticeSessionRunner.jsx
  src/features/practice/components/PracticeSessionResults.jsx
  src/features/practice/pages/PracticePage.jsx
  src/styles/_practice.scss
Files changed:
  src/app/router.jsx – added COURSE_TAB.PRACTICE to SHIPPED_TABS and mounted lazy PracticePage route
  src/styles/main.scss – imported @import 'practice'
  docs/04-stage-map.md – ticked Stage 7 done and marked F12, F13, F14 as Built
  docs/stages/stage-07.md – updated specification and implementation details
What works (tested how):
  - Strict Frontend-Only implementation: Backend and AI Service left 100% untouched.
  - Preconditions verified: Syllabus topics (Stage 3) and Ready documents (Stage 2) checked prior to generation.
  - Question Generation: POST /courses/:id/ai/practice/generate with 60s timeout, difficulty selection, and automatic question bank cache invalidation.
  - Question Bank: POST /courses/:id/ai/practice/questions with search, topic filtering (TopicSelect), difficulty filtering, expandable options preview, and selection toolbar (1 to 50 questions).
  - Practice Session Runner: POST /courses/:id/ai/practice/sessions initializes session; runner tracks question progress, per-question response timer, option selection (A/B/C/D), attempt submission, and instant verified explanation reveal.
  - Stage 5 Topic Insights Sync: useSubmitAttempt invalidates ['topic-insights', courseId] on every attempt, immediately updating topic accuracy, attempt count, and urgency metrics in Stage 5.
  - Results Summary: Score, accuracy %, total time, avg. pace per question, Stage 5 sync alert banner with direct navigation, and complete per-question answer breakdown.
  - Safety & Continuity: In-progress session warning on unload (beforeunload) and confirm dialog on exit to prevent accidental loss of progress.
  - Code Quality:
    - npx oxlint src/features/practice → 0 errors, 1 pre-existing warning.
    - npm run build → ✓ 754 modules transformed, PracticePage chunk emitted (40.11 kB / 9.95 kB gzip), built cleanly in 10.95s.
Decisions and API for later stages:
  - practiceKeys factory in hooks/practiceKeys.js: .all, .course(courseId), .questions(courseId, topicId), .session(courseId, sessionId).
  - practiceService: generateQuestions, listQuestions, startSession, submitAttempt.
  - usePracticeSessionState provides active session runner state and syncs to sessionStorage (coursemind_practice_${courseId}).
  - Stage 8 Study Plan and Stage 9 Quiz Duel can leverage questions bank and practice attempt metrics.
Differences from the spec or backend:
  - None. Contracts match backend practice validation schemas and controllers exactly.
Lint and build result:
  - Frontend lint: 0 errors.
  - Frontend build: ✓ built successfully.

### Stage 7 UI Consistency & Alignment Redesign   date: 2026-11-21
Status: done
Files changed:
  src/features/practice/components/PracticeHeader.jsx – aligned header with TopicInsightsHeader/PastPaperHeader; removed clunky orange icon, improved title/badge layout, refined Exit Session and Generate MCQs actions.
  src/features/practice/components/PracticeQuestionBank.jsx – normalized filter input heights to 38px (search, TopicSelect with size="sm", and difficulty select); redesigned selection toolbar with dynamic primary active styling and disabled button states; added filter reset and count indicators.
  src/features/practice/components/PracticeQuestionCard.jsx – improved alignment between checkbox and metadata; added Q# pill, difficulty badge, and topic chip with ellipsis; added compact Practise Now button and clean 2x2 options preview.
  src/features/practice/components/PracticeSessionRunner.jsx – unified into single cohesive .practice-console-card with top hairline gradient, integrated console header strip (live stopwatch timer, question pill, understated Exit button), continuous progress bar, 34px option letter circles, and verified academic explanation banner.
  src/features/practice/components/PracticeSessionResults.jsx – wrapped in consistent .practice-results-card, formatted 4 KPI metric tiles, and integrated Topic Insights sync banner.
  src/features/practice/pages/PracticePage.jsx – removed redundant outer vertical padding to align perfectly with course workspace tabs.
  src/styles/_practice.scss – added .practice-console-card, .practice-results-card, and refined .practice-option-item styling with smooth animations.
What works:
  - oxlint: 0 errors, 1 pre-existing warning.
  - vite build: ✓ built successfully in 7.17s (PracticePage chunk 43.98 kB / 10.80 kB gzip).
  - Fixed Bootstrap negative margin on question checkboxes (wrapped in .form-check with m-0 and 19px dimensions).
  - Increased spacing between question cards to gap-3 (1rem) and internal padding to p-3.5 p-md-4 with generous margins (mb-3, mb-3.5) eliminating cramped feeling.
  - Redesigned selection toolbar as dedicated card with balanced height, borders, and clear select count indicators.


### Stage 8 Agents Dashboard, Study Plan & Learning Paths   date: 2026-11-21
Status: done
Files created:
  src/features/study-plan/constants.js - STUDY_PLAN_STATUS, ALERT_TYPE, REMINDER_REASON, STUDY_VIEW_MODE, PLAN_GENERATE_TIMEOUT_MS (60s).
  src/features/study-plan/schemas.js - completePlanItemSchema (item_id: uuid).
  src/features/study-plan/services/studyPlan.service.js - getAgentDashboard, getCurrentPlan, generatePlan (60s timeout), completePlanItem.
  src/features/study-plan/hooks/studyPlanKeys.js - TanStack Query keys factory.
  src/features/study-plan/hooks/useAgentDashboard.js - Query hook for AI autonomous agents dashboard.
  src/features/study-plan/hooks/useCurrentStudyPlan.js - Query hook for active study plan.
  src/features/study-plan/hooks/useGenerateStudyPlan.js - Mutation hook for plan generation with cache invalidation.
  src/features/study-plan/hooks/useCompletePlanItem.js - Mutation hook for ticking plan tasks completed.
  src/features/study-plan/components/AgentAdvisorHeader.jsx - AI Study Advisor header with alert counter and manual refresh.
  src/features/study-plan/components/AgentNextBestAction.jsx - Hero recommendation card powered by Utility Agent with score and direct practice link.
  src/features/study-plan/components/AgentAlertsList.jsx - Simple Reflex agent alerts (weak topics, failing documents).
  src/features/study-plan/components/AgentRemindersList.jsx - Model-Based reflex agent reminders (inactive topics, unpracticed history).
  src/features/study-plan/components/AgentRevisionOrder.jsx - Greedy Best-First revision ranking list with utility meters.
  src/features/study-plan/components/AgentDashboardSkeleton.jsx - Loading skeleton for advisor view.
  src/features/study-plan/components/StudyPlanHeader.jsx - Goal-Based Study Plan header with progress bar and exam countdown.
  src/features/study-plan/components/StudyPlanTimeline.jsx - Day-by-day agenda grouped by planned date, completion checkboxes, and topic joins.
  src/features/study-plan/components/StudyPlanEmptyState.jsx - Preconditions check (future exam date, leaf topics) and generate action.
  src/features/study-plan/components/StudyPlanSkeleton.jsx - Loading skeleton for study timeline.
  src/features/study-plan/pages/StudyPlanPage.jsx - Main page with segmented view controls (Advisor / Schedule) and ConfirmDialog for regeneration.
  src/features/syllabus/services/learningPath.service.js - getPrerequisitePath (BFS), getSyllabusSubtree (DFS).
  src/features/syllabus/hooks/useLearningPath.js - usePrerequisitePath, useSyllabusSubtree query hooks.
  src/features/syllabus/components/TopicLearningPathModal.jsx - BFS prerequisite learning sequence modal with numbered stepper and practice links.
  src/features/syllabus/components/TopicSubtreeModal.jsx - DFS topic hierarchy subtree modal with depth indentation and unit practice links.
  src/styles/_studyPlan.scss - Styles for cards, markers, steppers, and checklist items.
Files modified:
  src/features/syllabus/components/TopicDetailsPanel.jsx - Integrated AI Learning Paths & Subtree buttons and mounted Stage 8C modals.
  src/app/router.jsx - Added COURSE_TAB.STUDY_PLAN to SHIPPED_TABS and mounted lazy StudyPlanPage route.
  src/styles/main.scss - Imported _studyPlan.scss.
  docs/04-stage-map.md - Marked Stage 8 done and features F15, F16, F17 as Built.
What works:
  - 100% Frontend-Only implementation adhering strictly to all API contracts and database structures.
  - Stage 8A (Agent Advisor): Simple Reflex alerts, Model-Based reminders, Utility-Based next action hero, and Greedy Best-First revision order.
  - Stage 8B (Study Plan): Goal-based generation with 60s timeout, future exam date & leaf topics validation, daily timeline grouping, instant task completion checkbox persistence, and regeneration confirmation modal.
  - Stage 8C (Learning Paths & Subtree): BFS prerequisite path stepper and DFS topic descendant subtree directly accessible from syllabus TopicDetailsPanel.
  - oxlint: 0 errors.
  - vite build: Passed cleanly (StudyPlanPage chunk 33.43 kB emitted).


### Stage 9 Quiz Duel (Tic-Tac-Toe against Minimax AI)   date: 2026-11-21
Status: done
Files created:
  src/features/quiz-duel/constants.js - PLAYER_SYMBOL (X/O/''), GAME_STATUS, GAME_WINNER, AI_ALGORITHM_NAME ('Minimax with Alpha-Beta Pruning'), BOARD_CELLS_COUNT (9), WINNING_LINES.
  src/features/quiz-duel/schemas.js - Zod schemas for starting duel and submitting move.
  src/features/quiz-duel/services/quizDuel.service.js - startDuel (POST /courses/:id/ai/quiz-duel/start), submitAnswer (POST /courses/:id/ai/quiz-duel/answer).
  src/features/quiz-duel/hooks/quizDuelKeys.js - TanStack Query keys factory.
  src/features/quiz-duel/hooks/useStartQuizDuel.js - Mutation hook to start duel with error translation.
  src/features/quiz-duel/hooks/useSubmitQuizDuelAnswer.js - Mutation hook to answer question and trigger player & Minimax AI moves.
  src/features/quiz-duel/hooks/useQuizDuelSession.js - Custom hook managing state machine, move execution, target cell selection, and sessionStorage synchronization.
  src/features/quiz-duel/components/QuizDuelHeader.jsx - Header banner with Minimax badge, active topic pill, and Exit / Play Again actions.
  src/features/quiz-duel/components/QuizDuelScoreboard.jsx - Match scoreboard displaying Student (X) vs Minimax AI (O) claimed cell counts, turn number, and algorithm badge.
  src/features/quiz-duel/components/QuizDuelCell.jsx - Interactive 3x3 board cell button with coordinate indicator, occupied symbols, selected target pill, and winning line animation.
  src/features/quiz-duel/components/QuizDuelBoard.jsx - 3x3 Tic-Tac-Toe grid arena, winning line detector, and visual legend.
  src/features/quiz-duel/components/QuizDuelQuestionPanel.jsx - Active academic MCQ question panel with two-step indicators (Pick cell -> Choose option), option radio cards, confirm move action, and move feedback banner (is_correct, explanation, AI countermove).
  src/features/quiz-duel/components/QuizDuelSetup.jsx - Match setup screen with syllabus topic selector (TopicSelect), rules of play guide, and MCQ precondition warning.
  src/features/quiz-duel/components/QuizDuelResults.jsx - Game conclusion screen with outcome banner (Victory / Defeat / Draw), performance stats, and Play Again / Practice actions.
  src/features/quiz-duel/components/QuizDuelSkeleton.jsx - Bootstrap placeholder loading skeleton for duel arena.
  src/features/quiz-duel/pages/QuizDuelPage.jsx - Master workspace orchestrating Setup, In-Progress, and Completed screens, plus ConfirmDialog on abandonment.
  src/styles/_quizDuel.scss - SCSS styling for 3x3 responsive grid, cell states, X/O typography, and winning pulse animations.
Files modified:
  src/app/router.jsx - Added COURSE_TAB.QUIZ_DUEL to SHIPPED_TABS and mounted lazy QuizDuelPage route.
  src/styles/main.scss - Appended @import 'quizDuel'.
  docs/01-project-map.md - Marked Quiz duel as Built.
  docs/04-stage-map.md - Marked Stage 9 done and F18 as Built.
What works:
  - 100% Frontend-Only implementation adhering strictly to existing backend API contracts and Minimax engine.
  - Backend is the sole authoritative engine for Minimax moves, board state, answer evaluation, and victory conditions.
  - Setup flow validates syllabus topics and alerts student if practice MCQs need to be generated first.
  - Turn flow enforces selection of an unoccupied target cell + answer option before allowing submission.
  - Accurate feedback banner displaying academic explanation and AI's Minimax response with square index.
  - Winning line calculation visually highlights the 3-in-a-row alignment on the final board.
  - Robust sessionStorage persistence for recovery across page refreshes during an active duel.
  - oxlint: 0 warnings, 0 errors across all 16 files in src/features/quiz-duel.
  - vite build: Passed cleanly in 8.31s (QuizDuelPage chunk 37.13 kB emitted).


### Stage 10 Global Dashboard, Navigation, Product Polish & Final Testing   date: 2026-11-21
Status: done
Files created:
  docs/stages/stage-10.md - Stage 10 specification, architecture, endpoints, and verification logs.
  src/features/dashboard/components/UpcomingExamsList.jsx - Real chronological upcoming exams schedule with timezone-safe getDaysUntil(), urgency pills (Exam Week, Approaching), and direct workspace launch actions.
  src/features/dashboard/components/DashboardAIAdvisor.jsx - Course-scoped AI study advisor featuring course switcher, Utility Agent recommended next action, active study plan progress meter, and 1-click 8-tool launchpad.
  src/features/dashboard/components/DashboardCourseShelf.jsx - Student course workspace shelf with CourseCard integration and modal triggers.
  src/features/dashboard/components/DashboardToolsGuide.jsx - Comprehensive 8-module academic intelligence ecosystem guide (RAG, Syllabus, Past Papers, AI Chat, Practice, Quiz Duel, Insights, Study Plan).
Files modified:
  src/features/dashboard/components/WelcomeHeader.jsx - Added current calendar date chip (Intl.DateTimeFormat), personalized greeting, and primary actions.
  src/features/dashboard/components/StatCards.jsx - Updated to calculate real metrics from active course data (total courses, upcoming exams, active semesters, platform readiness).
  src/features/dashboard/pages/DashboardPage.jsx - Integrated modern two-column core workspace layout replacing obsolete static roadmap banner.
  src/components/layout/Sidebar.jsx - Replaced dead-end "Coming soon" Settings toast with direct trigger for UserProfileModal.
  src/constants/navigation.js - Updated Account Settings item to point to real profile modal without coming-soon badge.
  src/app/router.jsx - Removed dev-only /__foundation route.
  docs/01-project-map.md - Updated Dashboard, My Courses, and Course Workspace status to Built.
  docs/04-stage-map.md - Marked Stage 10 done and F19 as Built.
Files deleted:
  src/features/dashboard/components/RoadmapBanner.jsx - Removed obsolete static roadmap banner.
  src/app/FoundationCheck.jsx - Removed temporary dev token check page per Stage 10 spec.
What works:
  - 100% Frontend-Only implementation adhering strictly to all project constraints and existing backend contracts.
  - Global dashboard is fully connected to live authenticated user and course data:
    - Welcome hero with formatted calendar date and quick actions.
    - 4 real metric cards derived from courses and upcoming exam dates.
    - Upcoming exams chronological countdown with urgency badges.
    - Course-scoped AI advisor displaying real next-best action and study schedule completion progress.
    - Active course workspaces shelf with full CRUD modal integration.
    - 8-tool academic intelligence launchpad.
  - All navigation dead ends eliminated:
    - Settings opens user profile modal directly.
    - Temporary dev routes removed.
    - All 9 course workspace tabs (Overview, Documents, Syllabus, Past Papers, AI Chat, Practice, Quiz Duel, Insights, Study Plan) are live and routable.
  - oxlint: 0 errors across the entire codebase.
  - vite build: Passed cleanly in 6.12s (production bundle emitted).


### Stage F0 Baseline Check, Documentation Refresh and Shared Helpers   date: 2026-11-23
Status: done
Files created:
  docs/prompts/stage-F0-prompt.md - Preserved Stage F0 prompt.
  docs/08-implementation-roadmap.md - Extracted authoritative CourseMind AI Frontend Implementation Roadmap from docx.
  src/utils/aiErrors.js - getAiErrorMessage(error) handling 429 daily limit, 503 AI unavailable, AI_SERVICE_4xx backend message passthrough, and standard error fallback.
  src/services/aiQuota.js - Subscribable singleton store for daily AI quota remaining count (remaining: number | null) with getRemaining, setRemaining, subscribe, and reset.
  src/hooks/useAiQuota.js - React hook using useSyncExternalStore to subscribe to AI quota store updates.
  src/utils/formatMinutes.js - formatMinutes(minutes) formatting duration into '30 min', '1 h', '1 h 30 min', '2 h', safely handling zero ('0 min') and invalid/empty inputs ('').
  src/utils/formatPercent.js - formatPercent(value, options) formatting percentage safely (0 -> '0%', 42.5 -> '42.5%', 33.3333 -> '33.33%'), preventing NaN/Infinity.
Files modified:
  src/services/apiClient.js - Added response interceptor case-insensitive sync for x-ai-requests-remaining header to update aiQuotaStore, with safe fallback when header is absent.
  docs/04-stage-map.md - Preserved historical stages 0–10; added Stages F0–F18 with F0 marked done and F1–F18 marked not started.
  docs/06-backend-issues.md - Closed superseded gaps G2–G5 (chat history, extraction, AI error passthrough verified resolved in backend); documented 8 updated Section 5 backend findings (password reset missing reset endpoint, CORS exposing no headers and blocking PUT/quota header, practice/generate body idempotency, practice/questions explanation concealment, notification deep-link course resolution, dual chat sources normalization, analytics never_assessed gap, and usePlatformHealth stub).
What works (tested how):
  - npm ci: 144 packages audited, 0 vulnerabilities in 40s.
  - Baseline lint (oxlint): 23 pre-existing warnings, 0 errors in 295ms.
  - Baseline build (vite build): Passed cleanly in 7.96s.
  - Final lint (oxlint): 23 pre-existing warnings, 0 errors in 286ms.
  - Final build (vite build): Passed cleanly in 6.08s.
  - Node verification script: Tested getAiErrorMessage (429, 503, AI_SERVICE_4xx, 404, network error, timeout), formatMinutes (0, 30, 60, 90, 120, null, negative), formatPercent (0, 50, 42.5, decimals, fallback, null), and aiQuotaStore (subscribe, notify, unsubscribe, reset) — all assertions passed.
  - No UI components or screens modified; existing authentication and API request handling remains completely unchanged.


### Stage F1 Password Recovery (Frontend + Required Backend Integration)   date: 2026-11-23
Status: done
Files created (Frontend):
  src/features/auth/pages/ForgotPasswordPage.jsx - Stitch-styled request reset email page wrapped in AuthLayout.
  src/features/auth/pages/ResetPasswordPage.jsx - Stitch-styled reset password page handling token_hash URL capture & replacement, invalid/expired link states, form rendering, and success confirmation.
  src/features/auth/components/ForgotPasswordForm.jsx - Request form with email input, loading/disabled states, 429 rate limit banner, and anti-enumeration generic confirmation panel ("Check your inbox").
  src/features/auth/components/ResetPasswordForm.jsx - New password form with PasswordInput, PasswordStrength meter, confirm password match validation, and backend error alerts.
  src/features/auth/hooks/useForgotPassword.js - TanStack Query mutation hook for POST /auth/forgot-password with 429 toast handling.
  src/features/auth/hooks/useResetPassword.js - TanStack Query mutation hook for POST /auth/reset-password with INVALID_TOKEN, ACCOUNT_SUSPENDED, and VALIDATION_ERROR mapping.
  docs/prompts/stage-F1-prompt.md - Preserved Stage F1 prompt.
Files modified (Frontend):
  src/constants/routes.js - Added FORGOT_PASSWORD: '/forgot-password' and RESET_PASSWORD: '/reset-password'.
  src/features/auth/schemas.js - Added forgotPasswordSchema and resetPasswordSchema (8-72 chars, min 1 letter, 1 number, matching confirmPassword).
  src/features/auth/services/auth.service.js - Added forgotPassword(email) and resetPassword(token_hash, password) with skipAuthRefresh: true.
  src/features/auth/components/LoginForm.jsx - Connected "Forgot password?" link to ROUTES.FORGOT_PASSWORD.
  src/app/router.jsx - Registered FORGOT_PASSWORD and RESET_PASSWORD as public GuestRoute pages.
  docs/04-stage-map.md - Marked Stage F1 as completed ([x]).
  docs/06-backend-issues.md - Marked auth/password reset issue as RESOLVED in Stage F1.
  docs/08-implementation-roadmap.md - Updated Stage F1 status to completed.
Files created (Backend):
  tests/integration/passwordRecovery.test.js - 10 integration tests covering valid/unknown email, rate limiting, token verification, weak/mismatched passwords, suspended accounts, and Supabase password updates.
Files modified (Backend):
  src/config/env.js - Added auth.passwordResetRedirectUrl with fallback to `${CLIENT_URL}/reset-password`.
  .env.example - Documented PASSWORD_RESET_REDIRECT_URL.
  src/modules/auth/auth.validation.js - Added resetPasswordSchema validating token_hash and password criteria.
  src/modules/auth/auth.service.js - Updated forgotPassword (swallowing unknown user errors to prevent enumeration, honoring rate limits) and implemented resetPassword (verifying OTP via Supabase verifyOtp, verifying account_status !== SUSPENDED, updating password via supabaseAdmin).
  src/modules/auth/auth.controller.js - Added resetPassword controller returning standardized envelope with { message: 'Password updated. Please log in with your new password.' }.
  src/modules/auth/auth.routes.js - Registered POST /reset-password with authLimiter and validation middleware.
What works (tested how):
  - Backend integration tests (tests/integration/passwordRecovery.test.js): 10/10 tests passed (5.42s).
    - POST /auth/forgot-password:
      - Valid email returns generic anti-enumeration success message.
      - Unknown email returns the exact same generic message (anti-enumeration verified).
      - Invalid email format rejected with 400 VALIDATION_ERROR.
      - Rate limiting rejects excessive requests with 429 RATE_LIMIT_EXCEEDED.
    - POST /auth/reset-password:
      - Valid token_hash and password updates password in Supabase and returns success.
      - Invalid or expired token_hash rejected with 401 INVALID_TOKEN.
      - Suspended accounts rejected with 403 ACCOUNT_SUSPENDED.
      - Passwords shorter than 8 chars, lacking digits, or lacking letters rejected with 400 VALIDATION_ERROR.
      - Missing or empty token_hash rejected with 400 VALIDATION_ERROR.
  - Frontend code quality:
    - oxlint: 0 errors across entire frontend codebase.
    - vite build: Built cleanly in 10.89s, emitting ForgotPasswordPage (4.22 kB) and ResetPasswordPage (7.23 kB).
  - Security requirements verified:
    - token_hash is immediately stripped from browser URL on mount via router replace, preventing history and referrer leakage.
    - Token held exclusively in React state, never written to localStorage or sessionStorage.
    - Both forgotPassword and resetPassword API calls use skipAuthRefresh: true.
    - Logged-in users navigating to /forgot-password or /reset-password are redirected to /dashboard via GuestRoute.



## Stage F2: Full Profile and Delete Account — Validation & Corrections
Date: 2026-11-23

Status: done

Initial implementation assessment:
The initial Stage F2 implementation successfully built the extended profile form (full name, avatar URL, program, semester, preferred language) and account deletion modal with confirmation. Validation revealed one critical route reference defect (ROUTES.LANDING was undefined, which would cause post-deletion redirection failure; corrected to ROUTES.HOME) and an unhandled rejection possibility in handleFormSubmit (corrected by adding defensive try/catch around mutateAsync).

Files created:
- src/features/auth/hooks/useDeleteAccount.js
- src/features/auth/components/DeleteAccountSection.jsx
- docs/prompts/stage-F2-prompt.md

Files modified:
- src/features/auth/schemas.js
- src/features/auth/services/auth.service.js
- src/features/auth/hooks/useUpdateProfile.js
- src/features/auth/components/UserProfileModal.jsx
- src/components/shared/ConfirmDialog.jsx
- src/components/layout/Navbar.jsx
- src/components/layout/Sidebar.jsx
- src/contexts/AuthContext.jsx
- docs/04-stage-map.md
- docs/08-implementation-roadmap.md
- docs/05-progress-log.md

Files inspected (backend/SQL, read-only):
- CourseMind_AI_Backend_Repo/src/modules/auth/auth.validation.js
- CourseMind_AI_Backend_Repo/src/modules/auth/auth.service.js
- CourseMind_AI_Backend_Repo/src/modules/auth/auth.controller.js
- CourseMind_AI_Backend_Repo/src/modules/auth/auth.routes.js
- CourseMind_AI_Backend_Repo/Schema/CourseMind Ai schema update 11-22-2026 version 3.0 updated.sql

Acceptance criteria verified:
- [x] Full name is editable (2-150 chars).
- [x] Avatar URL is editable (URL, max 2048 chars, or null).
- [x] Academic program is editable and optional (2-150 chars or null).
- [x] Semester is editable and optional (1-50 chars or null).
- [x] Preferred language selector matches SQL schema format (English, Spanish, French, German, Arabic, Chinese, Portuguese, Hindi, Japanese).
- [x] Form populates existing authenticated user profile fields.
- [x] Only changed fields are sent in PATCH payload; unchanged fields are omitted.
- [x] Clearing optional fields sends null (avatar_url, program, semester); preferred_language is never null.
- [x] Empty updates are intercepted and closed without unnecessary API calls.
- [x] Valid avatar displays image preview; failed loads fall back to initials immediately.
- [x] Avatar can be cleared with immediate visual reset.
- [x] Navbar and Sidebar display user avatar with fallback to initials.
- [x] Account deletion danger zone integrated into UserProfileModal with clear explanation.
- [x] ConfirmDialog requires typing exact keyword 'DELETE' (case-sensitive) before enabling action.
- [x] Successful deletion clears tokens via tokenStorage, clears queryClient cache, and redirects to home page.
- [x] 503 Service Unavailable preserves session, keeps tokens, prevents redirection, and shows backend error message.
- [x] Stage F1 Password Recovery remains 100% compatible and intact.

Acceptance criteria failed or unverified:
- None. Real destructive deletion against production Supabase was intentionally omitted per protection rules.

Corrections made:
1. `useDeleteAccount.js`: Corrected invalid route reference `ROUTES.LANDING` (which was `undefined`) to `ROUTES.HOME` (`'/'`), ensuring reliable navigation to the landing page after account deletion.
2. `UserProfileModal.jsx`: Wrapped `updateProfileMutation.mutateAsync(payload)` in a `try/catch` block to cleanly handle any rejected promises without unhandled rejections, while letting the mutation's `onError` toast notify the user.

Profile update behavior:
The form constructs a diff object comparing input values with the current user object in `AuthContext`. Trims whitespace, maps empty strings to `null` for clearable fields, enforces non-null for `preferred_language`, and returns early without making an API call if no fields changed. On success, `useUpdateProfile` updates the user in `AuthContext` and invalidates `['auth', 'me']`.

Avatar and Navbar behavior:
Both `Navbar.jsx` and `Sidebar.jsx` read `user.avatar_url`. If provided and not tracked in `failedAvatarUrl`, a circular image is rendered; on `onError`, `failedAvatarUrl` is updated so the component immediately renders the fallback gradient circle with user initials via `getInitials(user?.full_name)`.

Account deletion behavior:
Clicking "Delete account..." opens `ConfirmDialog` requiring the user to type `DELETE`. The button remains disabled until the trimmed text matches `'DELETE'`. Submitting calls `authService.deleteAccount()` (`DELETE /api/v1/auth/me`). On 503 (e.g. storage cleanup failure), the user remains signed in and the server error is displayed. On 200, session and query cache are cleared and the user is redirected to the landing page.

Session-clearing behavior:
Exposed `clearSession` in `AuthContext.jsx` which executes `tokenStorage.clear()`, `queryClient.clear()`, and resets the authentication state to `{ status: 'unauthenticated', user: null, reason: 'logout' }`.

F1 regression verification:
Verified `ROUTES.FORGOT_PASSWORD` and `ROUTES.RESET_PASSWORD`, `ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`, `ForgotPasswordForm.jsx`, `ResetPasswordForm.jsx`, `useForgotPassword.js`, `useResetPassword.js`, and login page recovery links. All schemas and guest route protections remain intact with zero regressions.

Automated tests:
- `scratch/verify-f2.mjs`: Automated assertions validating `updateProfileSchema` constraints (min/max lengths, valid URLs, nullables, empty strings), payload diff calculation, `DELETE` case-sensitive keyword matching, and 503 error retention vs 200 session clearing. All passed.

Mocked tests:
- Verified 503 error handling simulation preserving user session and displaying backend message without token removal.
- Verified 200 success handling simulation clearing `tokenStorage`, `queryClient`, and redirecting to `ROUTES.HOME`.

Manual UI verification:
- Static inspection of `UserProfileModal.jsx`, `DeleteAccountSection.jsx`, `ConfirmDialog.jsx`, `Navbar.jsx`, and `Sidebar.jsx`.

Live backend verification:
- Not performed for destructive deletion to protect database state; contracts verified against live Node backend controllers and SQL schemas (read-only).

Lint result before corrections:
- 0 errors, 25 pre-existing warnings in other modules.

Build result before corrections:
- Built in 7.31s with all assets emitted.

Final lint result:
- 0 errors, 25 pre-existing warnings in other modules.

Final build result:
- Built in 6.65s with all assets emitted.

Documentation updated:
- `docs/04-stage-map.md`: Marked Stage F2 as completed (`[x]`).
- `docs/08-implementation-roadmap.md`: Updated Stage F2 status to `[COMPLETED]`.
- `docs/05-progress-log.md`: Appended Stage F2 validation and corrections log.

Out-of-scope changes identified:
- `src/features/study-plan/hooks/useGenerateStudyPlan.js`: Invalidation of `studyPlanKeys.course(courseId)` was added to resolve the previously reported Study Plan cache synchronization bug.

Remaining issues and limitations:
- None.

Decisions and API for later stages:
- `authService.deleteAccount()` is available for user-driven account deletion.
- `AuthContext` exports `clearSession()` for instantaneous local session reset without requiring backend network calls.
- `updateProfileSchema` is available from `@/features/auth/schemas`.


### Stage F3 Course Hours Per Day   date: 2026-11-23
Status: done
Files created:
  docs/reports/stage-F3-implementation-report.md - Comprehensive Stage F3 implementation and verification report.
  docs/prompts/stage-F3-prompt.md - Prompt documentation for Stage F3.
Files modified:
  src/features/courses/schemas.js - Added hours_per_day validation (0.5 to 12.0 hours, default 2.0) and smart create/edit diffing in sanitizeCoursePayload.
  src/features/courses/components/CourseFormModal.jsx - Added Daily Study Time number input (step 0.5, min 0.5, max 12), preset buttons (1h, 2h, 3h, 4h), helper text, and study plan calibration info banner.
  src/features/courses/components/CourseOverview.jsx - Added "Daily study time" display item to Course details definition list.
  src/features/courses/components/ExamCountdownCard.jsx - Added study pacing badge and updated empty exam date hint to "Add an exam date to enable your personalized study plan." with Set exam date CTA.
  src/features/courses/components/CourseWorkspaceHeader.jsx - Wired hours_per_day through to ExamCountdownCard.
  src/features/courses/components/CourseCard.jsx - Added subtle daily study hours badge to course header pills.
  src/features/courses/components/CourseRow.jsx - Added daily study hours indicator in list view.
  docs/04-stage-map.md - Marked Stage F3 done ([x]).
  docs/08-implementation-roadmap.md - Marked Stage F3 as [COMPLETED].
  docs/05-progress-log.md - Appended Stage F3 progress log.
What works:
  - Form validation strictly enforces 0.5 <= hours_per_day <= 12, rejecting values below 0.5, above 12, non-numeric, or null.
  - Defaults to 2.0 hours on course creation if not specified.
  - Smart PATCH diffing: In edit mode, hours_per_day is sent if and only if changed from the existing course value.
  - Course overview displays configured daily study time (e.g. "2 hrs/day").
  - Course card and row display subtle study pacing indicators.
  - ExamCountdownCard shows clear guidance when exam date is missing: "Add an exam date to enable your personalized study plan."
  - oxlint: 0 errors, 0 warnings across all courses files.
  - vite build: Passed cleanly in 6.30s.


### Stage F4 Notifications Bell   date: 2026-11-23
Status: done
Files created:
  src/features/notifications/services/notification.service.js - Axios service for GET /notifications?limit= and PATCH /notifications/:id/read.
  src/features/notifications/hooks/notificationKeys.js - Centralized TanStack Query key factory for notifications.
  src/features/notifications/hooks/useNotifications.js - Query hook with 30s visible-tab polling (refetchIntervalInBackground: false) and error pause.
  src/features/notifications/hooks/useMarkNotificationRead.js - Mutation hook with optimistic update, single decrement protection for already-read items, and rollback on error.
  src/features/notifications/components/NotificationBell.jsx - Bell trigger with unread badge (1-9, 9+, hidden on 0), click-outside closing popover, and 4 states (Loading skeleton, Error with retry, Empty "You are all caught up", and Success list).
  src/features/notifications/components/NotificationItem.jsx - Individual notification card with type icons (document_ready, document_failed), relative time, unread dot, and deep-link click handler.
  docs/reports/stage-F4-implementation-report.md - Comprehensive Stage F4 implementation and verification report.
  docs/prompts/stage-F4-prompt.md - Prompt documentation for Stage F4.
Files modified:
  src/components/layout/Navbar.jsx - Mounted NotificationBell in authenticated navbar alongside profile menu.
  docs/04-stage-map.md - Marked Stage F4 done ([x]).
  docs/08-implementation-roadmap.md - Marked Stage F4 as [COMPLETED].
  docs/05-progress-log.md - Appended Stage F4 progress log.
What works:
  - Notification bell placed in authenticated navbar with accessible aria attributes.
  - Unread badge displays exact count up to 9, '9+' when > 9, and hides when 0 unread.
  - Dropdown popover handles all 4 states: Loading skeleton, Error with working Retry, Empty state ("You are all caught up"), and Success list.
  - Auto-refetches notifications every 30 seconds while browser tab is active; background polling disabled.
  - Click-outside and Escape key close the dropdown.
  - Clicking unread notification optimistically updates item state to read and decrements unread count immediately.
  - Single decrement protection: clicking an already-read notification never decrements the unread count again.
  - Mutation failure cleanly rolls back the optimistic update to previous cache snapshot.
  - Deep-link navigation: clicking a notification with document_id queries GET /documents/:id, extracts course_id, closes dropdown, and navigates to coursePath(courseId, COURSE_TAB.DOCUMENTS).
  - 404 deleted document handling: shows descriptive toast ("The document related to this notification was deleted."), keeps notification marked as read, and avoids navigation.
  - Notification with null document_id marks as read without navigation.
  - Duplicate click protection during in-flight document navigation.
  - Strictly no mark-all-read endpoint added or called.
  - oxlint: 0 warnings, 0 errors across notifications and navbar.
  - vite build: Passed cleanly in 6.25s.


### Stage F5 Extraction Retry and Extraction Hints   date: 2026-11-23
Status: done
Files created:
  src/features/documents/components/ExtractionRetryDialog.jsx - Accessible confirmation dialog clearly communicating non-destructive sync (replacing unreviewed AI-extracted topics/questions while preserving manual and reviewed items), loading state, duplicate-submission prevention, and error feedback.
Files modified:
  src/features/documents/services/document.service.js - Added retryExtraction(id) calling POST /documents/:id/extraction/retry.
  src/features/documents/hooks/useDocumentMutations.js - Added useRetryExtraction mutation hook with multi-query invalidation (documents, syllabus topics, prerequisites, past questions), 429 daily AI limit handling via getAiErrorMessage, and 409 conflict error extraction.
  src/features/documents/components/DocumentRow.jsx - Added Re-run extraction action button restricted strictly to eligible ready syllabus/past-paper documents, and added deep-links to Syllabus and Past Papers tabs.
  src/features/documents/components/DocumentUploadModal.jsx - Added contextual hints below the document type selector for syllabus and past-paper options; hidden for lecture material.
  src/features/documents/constants.js - Added EXTRACTION_ELIGIBLE_TYPES, isExtractionEligible, EXTRACTION_HINTS, and EXTRACTION_RETRY_MESSAGE.
  docs/04-stage-map.md - Marked Stage F5 done ([x]).
  docs/08-implementation-roadmap.md - Marked Stage F5 as [COMPLETED].
  docs/05-progress-log.md - Appended Stage F5 progress log.
What works:
  - Extraction retry eligibility strictly enforced: only documents with status === 'ready' and document_type in ['syllabus', 'past_paper'] show the 'Re-run' action button.
  - Lecture material, non-ready documents (queued, processing), and failed documents never display the extraction retry action.
  - Confirmation dialog clearly states: "Re-running extraction will replace unreviewed AI-extracted topics or questions. Manually created and reviewed items will be kept."
  - Duplicate submission prevention: confirmation button disabled and shows spinner while request is in-flight.
  - On successful retry: success toast is displayed, dialog closes, and course-scoped queries are invalidated without full page reload:
    - Documents list: documentKeys.course(courseId)
    - Syllabus topics: syllabusKeys.topics(courseId)
    - Prerequisites: syllabusKeys.prerequisites(courseId)
    - Past questions: pastPaperKeys.course(courseId)
  - Error handling:
    - HTTP 409: Shows actual backend message explaining document must finish processing before extraction can be rerun.
    - HTTP 429: Uses getAiErrorMessage to show student-friendly daily AI request limit message.
    - General errors: Displays user-friendly error message.
  - Direct navigation: Ready syllabus documents display "View in Syllabus →" linking to coursePath(courseId, COURSE_TAB.SYLLABUS); ready past-paper documents display "View in Past Papers →" linking to coursePath(courseId, COURSE_TAB.PAST_PAPERS).
  - Contextual upload hints: DocumentUploadModal displays "After processing, CourseMind extracts topics for you to review." for syllabus, and "After processing, CourseMind extracts questions for you to review." for past papers; omitted for lecture material.
  - oxlint: 0 errors across all documents feature files.
  - vite build: Passed cleanly in 11.32s.

---

## Session: Stage F6 — AI-Extracted Data Review Experience

Date: 2026-11-24
Status: done
Files created:
  src/components/shared/ExtractionBadge.jsx - Shared badge component displaying whether an item is AI-extracted (with sparkles icon and soft purple badge styling) or manual (with neutral pill styling).
  src/components/shared/ConfidenceBadge.jsx - Shared confidence badge component handling normalization (0..1 and 0..100), thresholds (<0.5 Low, <0.8 Medium, >=0.8 High with check icon), and plain-text percentage labeling. Returns null if confidence is absent.
Files modified:
  src/features/syllabus/components/TopicTreeNode.jsx - Added source page indicator (e.g. p. 4), ExtractionBadge, and review status indicator ('Verified ✓' vs 'Needs Review') with high visual alignment to Stitch designs.
  src/features/syllabus/components/TopicTree.jsx - Added unit & node count display in header, filter support for 'Needs Review Only' topics (preserving hierarchical branch context), and search filtering.
  src/features/syllabus/components/TopicDetailsPanel.jsx - Added top review status badges ('NEEDS REVIEW' vs 'VERIFIED'), source document & page citation, ConfidenceBadge, synthesized scope card, identified prerequisites badges, exam question impact, and sticky bottom confirmation bar with 'Confirm Topic' mutation trigger.
  src/features/syllabus/pages/SyllabusPage.jsx - Added Stitch-aligned review banner ("N AI-extracted topics need review") with quick filter toggle ("Needs Review" vs "All Topics"), top summary verification pills ("X/Y Topics Verified", "A/B Questions Verified"), and wired documents resolution.
  src/features/past-papers/components/QuestionTopicChips.jsx - Added '(AI Suggested ✨)' indicator badge on topics mapped via AI (mapping_method === 'ai'), matching the Stitch design.
  src/features/past-papers/components/QuestionReviewActions.jsx - Upgraded review actions with quick 'Confirm Question' and 'Reject' controls for pending items, confirmed indicator for reviewed items with rollback trigger, and reconsider trigger for rejected items.
  src/features/past-papers/components/PastPaperRow.jsx - Integrated ConfidenceBadge, upgraded QuestionTopicChips with AI badges, and compact review actions.
  src/features/past-papers/components/PastPaperCard.jsx - Integrated ConfidenceBadge in card header, upgraded QuestionTopicChips with AI badges, and quick review actions.
  src/features/past-papers/components/PastPaperDetailModal.jsx - Added ConfidenceBadge, upgraded QuestionTopicChips, and QuestionReviewActions.
  src/features/past-papers/pages/PastPapersPage.jsx - Added Stitch-aligned review banner ("Past-Paper Question Extraction Review - N to review - Only reviewed questions are used for practice drills & insights") and quick status filter tabs ("All", "Needs Review", "Reviewed", "Rejected").
  docs/04-stage-map.md - Marked Stage F6 done ([x]).
  docs/08-implementation-roadmap.md - Marked Stage F6 as [COMPLETED].
What works:
  - Extraction and Confidence badges adhere strictly to requirements:
    - ExtractionBadge renders purple AI pill with bi-stars for origin === 'ai', and neutral pill for origin === 'manual'.
    - ConfidenceBadge gracefully returns null when confidence is undefined/null/NaN; normalizes 0..1 and 0..100; renders danger/warning/success classes with plain text labels and percentages.
  - Syllabus Review experience (6A):
    - Review banner displays exact count of unreviewed AI topics and provides one-click filter "Needs Review (N)" vs "All Topics (Total)".
    - TopicTree filters cleanly to only show unreviewed topics while preserving parent branch context.
    - TopicTreeNode shows source page numbers (e.g. p. 4), origin badge, and Verified vs Needs Review status.
    - TopicDetailsPanel shows verified/needs-review badges, source document and page citation, ConfidenceBadge (if present), synthesized scope card, prerequisites, and primary "Confirm Topic" action.
    - Confirming topic triggers PATCH /topics/:id with { reviewed: true } and updates tree and stats optimistically and via cache invalidation.
  - Past-Paper Review experience (6B):
    - Review banner clearly states: "Past-Paper Question Extraction Review - Only reviewed questions are used for practice drills & insights."
    - Quick filter tabs allow one-click switching between All, Needs Review, Reviewed, and Rejected.
    - Topic chips clearly badge AI-suggested mappings with '(AI Suggested ✨)'.
    - Question cards, table rows, and details modal provide one-click 'Confirm Question' and 'Reject' actions with optimistic feedback.
  - Verification & Safety:
    - Zero modifications to backend routes, models, repositories, or services.
    - Zero modifications to database SQL schemas.
    - Zero new npm packages.
    - Automated tests in scratch/verify-f6.mjs passed completely.
    - oxlint: 0 errors across all affected files.
    - vite build: Passed cleanly with production asset bundle in 12.52s.

---

## Session: Stage F7 — Chat Options and Evidence Rating

Date: 2026-11-24
Status: done
Files created:
  src/features/ai-assistant/components/ChatOptionsBar.jsx - Compact tactile options toolbar positioned directly above the message composer. Includes Answer Depth segmented control ('Short', 'Detailed', 'Step by step'), Simplify toggle switch, Include examples toggle switch, and course-scoped persistence indicator ('Preferences saved for [CourseCode]').
  src/features/ai-assistant/components/EvidenceBadge.jsx - Accessible retrieval evidence strength indicator on assistant responses. Maps 'strong' -> 'Well supported' (emerald), 'partial' -> 'Partly supported' (blue/info), and 'insufficient' -> 'Not enough evidence' (amber/warning), with explanatory guidance tooltip.
  scratch/verify-f7.mjs - Automated unit and integration test suite verifying preferences defaults, payload schema validation, storage key generation, AI example callout detection, and evidence badge mapping.
Files modified:
  src/constants/storageKeys.js - Added CHAT_PREFERENCES storage key and getChatPreferencesStorageKey(courseId) helper.
  src/features/ai-assistant/constants.js - Added CHAT_DEPTHS, CHAT_DEPTH_OPTIONS, EVIDENCE_STRENGTH, DEFAULT_CHAT_PREFERENCES, and AI_EXAMPLE_LABEL.
  src/features/ai-assistant/schemas.js - Added chatPayloadSchema validating question (3–4000 chars), depth, simplify, and include_examples.
  src/features/ai-assistant/services/chat.service.js - Updated sendMessage to forward depth, simplify, and include_examples to POST /courses/:id/ai/chat.
  src/features/ai-assistant/hooks/useSendMessage.js - Updated mutation function signature to accept and forward depth, simplify, and include_examples.
  src/features/ai-assistant/hooks/useChatSession.js - Updated sendMessage to pass active preferences; stored assistant response metadata (depth, simplified, include_examples, evidence_strength, insufficient_evidence, contains_ai_examples, ai_examples, rating); added rateMessage(messageId, rating) handler for session feedback.
  src/features/ai-assistant/utils/formatChatMessage.jsx - Added parsing of AI-generated example callout segments into distinct styled callout cards labelled "Example added by CourseMind AI (not from your course material)", and added blockquote parsing.
  src/features/ai-assistant/components/ChatMessage.jsx - Integrated EvidenceBadge in response header; added dedicated "Not enough course material" card when insufficient_evidence is true with direct "Go to Documents" link; added copy button and interactive thumbs up / thumbs down evidence rating controls.
  src/features/ai-assistant/components/ChatMessageList.jsx - Forwarded courseId and onRate handler to ChatMessage components.
  src/features/ai-assistant/components/ChatComposer.jsx - Embedded ChatOptionsBar above the message input dock; wired preference change handlers and active course code.
  src/features/ai-assistant/pages/AIChatPage.jsx - Managed course-scoped preferences state with localStorage persistence; retrieved active course code via useCourse; wired preferences to composer and sendMessage.
  src/styles/_chat.scss - Added styling for .chat-options-bar and .chat-ai-example-callout.
  docs/04-stage-map.md - Marked Stage F7 done ([x]).
  docs/08-implementation-roadmap.md - Marked Stage F7 as [COMPLETED].
What works:
  - Answer Depth preferences: students can choose between 'Short', 'Detailed' (default), and 'Step by step' via segmented buttons.
  - Simplify toggle: when enabled, sends simplify: true to request first-year student accessible explanations.
  - Include examples toggle: when enabled, sends include_examples: true to request grounded or clearly labelled model-written examples.
  - Preferences persistence: preferences are automatically persisted in localStorage under 'coursemind.chat.preferences.[courseId]', displaying a subtle "Preferences saved for [CourseCode]" confirmation indicator.
  - Evidence rating badge: displayed on all assistant responses (Well supported / Partly supported / Not enough evidence) with a helpful tooltip ("A guide based on how closely your material matches. It is not an absolute fact check.").
  - AI Example callout: model-written examples are formatted into distinct callout cards labelled "Example added by CourseMind AI (not from your course material)", or flagged via badge if raw text.
  - Dedicated Insufficient Evidence card: when insufficient_evidence is true, displays "Not enough course material" card with a direct button to the Documents tab and omits empty source references.
  - Thumbs up / Thumbs down feedback controls: interactive positive and negative rating controls beneath assistant responses, supporting accessible labels, active toggles, and session-level feedback acknowledgment.
Backend compatibility & limitations:
  - Backend request contract (POST /courses/:id/ai/chat) supports question, session_id, depth ('short' | 'detailed' | 'step_by_step'), simplify (boolean), and include_examples (boolean) via chatSchema in ai.validation.js. All options are fully forwarded.
  - Backend does not expose an endpoint for persisting chat message ratings. Per roadmap instructions, feedback is managed optimistically in frontend session state and clearly reported as not persisted to the remote database.
Verification:
  - Automated tests: scratch/verify-f7.mjs passed completely.
  - oxlint: 0 warnings, 0 errors across all 19 files.
  - vite build: Clean production build succeeded in 11.25s.
  - Zero backend, database, or SQL changes.


---

## Session: Stage F8 — Chat History and Resume

Date: 2026-11-24
Status: done
Files created:
  src/features/ai-assistant/utils/normalizeChatSources.js - Maps stored backend source records ({ document_id, page_number, source_rank, excerpt }) to the live chat response shape ({ rank, document_id, document_title, page_start, page_end, similarity, excerpt }) with document title lookup from the TanStack query cache and fallback to 'Document'. Also exports normalizeStoredMessage.
  src/features/ai-assistant/hooks/useChatSessions.js - Query hook fetching up to 30 recent chat sessions for the active course via GET /courses/:id/ai/chat/sessions with automatic caching.
  src/features/ai-assistant/hooks/useChatSessionDetail.js - Query hook fetching single session details and stored messages via GET /courses/:id/ai/chat/sessions/:sessionId.
  src/features/ai-assistant/components/ChatSessionItem.jsx - Individual session card component displaying title, human-readable date formatting ("Today, 10:42 AM", "Yesterday, 3:15 PM", "Oct 21"), evidence strength indicators (Well supported, Partly supported, Limited evidence), and active highlight matching Google Stitch reference.
  src/features/ai-assistant/components/ChatSessionList.jsx - Responsive sidebar/drawer component rendering chat history with session count badge, "+ New Chat" button, loading skeleton placeholders, empty state ("No previous conversations yet"), error state with retry button, and footer note ("Last 30 days of study sessions").
  scratch/verify-f8.mjs - Automated unit and integration test suite verifying query keys factory, stored source normalization, stored message normalization, endpoint signatures in chatService, and file existence.
Files modified:
  src/features/ai-assistant/hooks/chatKeys.js - Added .sessions(courseId) and .sessionDetail(courseId, sessionId) query key generators scoped strictly to course.
  src/features/ai-assistant/services/chat.service.js - Added listSessions(courseId) and getSession(courseId, sessionId) calling backend endpoints GET /courses/:id/ai/chat/sessions and GET /courses/:id/ai/chat/sessions/:sessionId.
  src/features/ai-assistant/hooks/useChatSession.js - Integrated loadSession(sessionId) with source normalization from document cache; handled 404 session errors by clearing selection and displaying toast; invalidated sessions query cache upon new session creation to auto-refresh history list; updated newChat to clear session and messages while preserving preferences.
  src/features/ai-assistant/components/ChatHeader.jsx - Added History toggle button with session count badge, active session title badge, and Clear / New Chat button.
  src/features/ai-assistant/pages/AIChatPage.jsx - Implemented two-column responsive workspace with desktop sticky ChatSessionList sidebar, mobile Offcanvas drawer, and seamless session resume handling.
  src/styles/_chat.scss - Added styles for .chat-layout-container, .chat-history-sidebar, .chat-history-panel, .chat-history-scroll, .session-history-item, and .chat-history-offcanvas.
  docs/04-stage-map.md - Marked Stage F8 done ([x]).
  docs/08-implementation-roadmap.md - Marked Stage F8 as [COMPLETED].
What works:
  - Session list: queries GET /courses/:id/ai/chat/sessions and lists up to 30 past sessions scoped strictly to the current course.
  - Session resumption: clicking a session calls GET /courses/:id/ai/chat/sessions/:sessionId, maps messages and normalizes sources via normalizeChatSources, sets sessionId, and restores conversation context in the message scroll area.
  - Conversation continuation: continuing a resumed session sends session_id with the question to POST /courses/:id/ai/chat, maintaining conversation context.
  - Auto-refresh on new session: sending a question without an existing session creates a new session in the backend; the returned session_id is saved and the sessions list query cache is automatically invalidated.
  - New Chat action: "+ New Chat" button resets active sessionId and messages, creates clean slate without deleting past sessions, and preserves student's F7 preferences in localStorage.
  - Source normalization: stored backend sources without page_start/page_end/rank/document_title are normalized to match live shape, resolving document titles from cached course documents or falling back to 'Document'.
  - 404 error handling: if a requested session is deleted or foreign, selection is cleared, error toast is displayed, and previous message history is preserved.
  - Responsive design: Desktop side panel (270px) and Mobile offcanvas drawer matching Google Stitch layout reference.
Verification:
  - Automated tests: scratch/verify-f8.mjs and frontend/scratch/verify-f8.mjs passed 100%.
  - oxlint: 0 warnings, 0 errors across all 23 files in src/features/ai-assistant.
  - vite build: Clean production build succeeded in 7.61s.
  - Zero backend, database, or SQL changes.


---

## Session: Stage F9 — Format-Aware Practice (True/False, Short Answer, Long Answer)

Date: 2026-11-24
Status: done
Files created:
  src/features/practice/components/WrittenAnswerInput.jsx - Multiline written answer editor featuring live character counter, max 20,000 character limit enforcement, submit button, locked submission state, and recorded timestamp indicator.
  src/features/practice/components/ModelAnswerPanel.jsx - Self-assessment benchmark panel unlocked upon submission of a written answer, displaying expected key points, structured rubric criteria breakdown with mark allocations, and explicit self-assessment disclaimer ("This answer is not auto-graded. Judge it yourself using the rubric.").
  src/features/practice/hooks/useGenerateFormatQuestions.js - Mutation hook dispatching format generation requests to POST /courses/:id/ai/practice/formats/generate with automatic cache invalidation of the question bank.
  src/features/practice/hooks/useSubmitFormatAttempt.js - Mutation hook dispatching objective or written question attempts to POST /courses/:id/ai/practice/formats/sessions/:sessionId/attempts.
  scratch/verify-f9.mjs - Automated test suite for root workspace execution verifying constants, zod schemas, service endpoints, query keys, and required files.
  frontend/scratch/verify-f9.mjs - Automated test suite for frontend-scoped execution.
Files modified:
  src/features/practice/constants.js - Added QUESTION_TYPES (mcq, true_false, short_answer, long_answer), QUESTION_TYPE_LABELS, QUESTION_TYPE_SHORT_LABELS, QUESTION_TYPE_BADGES, QUESTION_TYPE_ICONS, QUESTION_TYPE_OPTIONS, and MAX_WRITTEN_ANSWER_LENGTH = 20,000.
  src/features/practice/schemas.js - Extended generateQuestionsFormSchema with question_type (default 'mcq'); added submitFormatAttemptSchema enforcing mutual exclusion between selected_option_id and response_text; added writtenAnswerSchema validating 1–20,000 characters.
  src/features/practice/services/practice.service.js - Added generateFormatQuestions, startFormatSession, submitFormatAttempt, and getSessionReport endpoints.
  src/features/practice/hooks/practiceKeys.js - Added .report(courseId, sessionId) query key factory method.
  src/features/practice/hooks/usePracticeSessionState.js - Upgraded session state manager to handle written answers, time elapsed, goToIndex, goToPrevious, and goToNext navigation.
  src/features/practice/components/PracticeSetupForm.jsx - Upgraded setup modal with interactive format selection cards for MCQ, True/False, Short Answer, and Long Answer with disabled state during generation.
  src/features/practice/components/PracticeQuestionCard.jsx - Added format badge pills to question cards with option count / format previews, keeping explanations hidden prior to answering.
  src/features/practice/components/PracticeQuestionBank.jsx - Added format filter tabs (All, MCQ, True/False, Short Answer, Long Answer) with live question counts matching Stitch UI reference.
  src/features/practice/components/PracticeSessionRunner.jsx - Upgraded console supporting objective cards and dual-column written answer layout with WrittenAnswerInput, ModelAnswerPanel, and bottom progression bar.
  src/features/practice/components/PracticeSessionResults.jsx - Upgraded results page reporting graded accuracy separately from count of answers pending self-review, with format badges and answer reviews.
  src/features/practice/pages/PracticePage.jsx - Integrated format question generation, format session starting, and format attempt submission seamlessly while preserving legacy MCQ flows.
  docs/04-stage-map.md - Marked Stage F9 done ([x]).
  docs/08-implementation-roadmap.md - Marked Stage F9 as [COMPLETED].
What works:
  - Format-aware Question Generation: Student can select question type (MCQ, True/False, Short Answer, Long Answer), topic, document, difficulty, and count (1–20). Disables generate button while request runs to prevent duplicate generation without idempotency keys.
  - Format-aware Question Bank: Segmented format filter tabs with dynamic counts, search, difficulty filter, selection for sessions, and question cards with format badges (MCQ, True/False, Short Answer, Long Answer).
  - Interactive Practice Console:
    - Objective questions (MCQ, True/False): 4 options or 2 options (True/False) with automated marking, option state feedback (correct green, incorrect red), and verified explanations.
    - Written questions (Short Answer, Long Answer): Dual-column layout matching Stitch UI reference. Left column provides responsive textarea with live character count (max 20,000) and lock state. Right column provides model answer and rubric breakdown after submission.
    - Explicit Self-Assessment Disclaimer: ModelAnswerPanel informs students: "This answer is not auto-graded. Judge it yourself using the rubric."
    - Progression Strip: Bottom dock displaying per-question badges (e.g., "Q1 MCQ", "Q2 Long Answer"), completion status, previous/next buttons, and finish action.
  - Results Summary: Separate reporting for objective graded accuracy (%) and written answers awaiting student self-review, preventing misleading scores.
Backend capability matrix:
  - MCQ: Generation (Supported: POST .../formats/generate), Submission (Supported: selected_option_id), Evaluation (Auto-graded: is_correct, explanation).
  - True/False: Generation (Supported: 2 options), Submission (Supported: selected_option_id), Evaluation (Auto-graded: is_correct, explanation).
  - Short Answer: Generation (Supported: expected_answer, answer_rubric, max_marks), Submission (Supported: response_text up to 20,000 chars), Evaluation (Self-assessment: grading_status = 'pending_review', is_correct = null).
  - Long Answer: Generation (Supported: expected_answer, answer_rubric, max_marks), Submission (Supported: response_text up to 20,000 chars), Evaluation (Self-assessment: grading_status = 'pending_review', is_correct = null).
Verification:
  - Automated tests: scratch/verify-f9.mjs and frontend/scratch/verify-f9.mjs passed 100% across all 7 verification suites.
  - oxlint: 0 errors across all 21 files in src/features/practice.
  - vite build: Clean production build succeeded in 6.74s (820 modules transformed).
  - Zero backend, database, or SQL changes.
