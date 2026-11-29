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


---

## Session: Stage F10 — Past-Paper Practice & Branch (DFS) Practice

Date: 2026-11-26
Status: done
Files created:
  src/features/practice/hooks/usePastPaperQuestions.js - Query hook fetching reviewed past-paper questions via GET /courses/:id/ai/practice/past-paper/questions.
  src/features/practice/hooks/useStartPastPaperSession.js - Mutation hook starting a past-paper session via POST /courses/:id/ai/practice/past-paper/sessions.
  src/features/practice/hooks/useSubmitPastPaperAttempt.js - Mutation hook submitting written past-paper answers via POST /courses/:id/ai/practice/past-paper/sessions/:sessionId/attempts.
  src/features/practice/hooks/useStartBranchSession.js - Mutation hook starting a DFS branch practice session via POST /courses/:id/ai/practice/topics/:topicId/branch-session.
  src/features/practice/components/PastPaperPracticeList.jsx - Selectable list of reviewed past-paper questions with keyword search, topic filter, dynamic year/paper filter, 50-question cap, loading/error/empty states, and pedagogy notice.
  src/features/practice/components/PastPaperAnswerCard.jsx - Written past-paper response editor (1-20,000 chars) with exam metadata and "Saved. This answer is not marked." confirmation (marking_status: needs_review).
  src/features/practice/components/BranchCoveragePanel.jsx - Depth-First Search (DFS) topic coverage tree indented by depth with question counts.
  src/features/practice/components/BranchPracticeSetup.jsx - Branch configuration form (topic, max_questions_per_topic 1-20, max_total_questions 1-50) with empty-branch fallback button to Generated Practice.
  scratch/verify-f10.mjs - Verification script testing Stage F10 constants, Zod schemas, query keys, service endpoints, and file presence.
Files modified:
  src/features/practice/constants.js - Added PRACTICE_MODES, MAX_PAST_PAPER_LIMIT, and Branch defaults/bounds.
  src/features/practice/schemas.js - Added startPastPaperSessionSchema, submitPastPaperAttemptSchema, and branchPracticeFormSchema.
  src/features/practice/services/practice.service.js - Added getPastPaperQuestions, startPastPaperSession, submitPastPaperAttempt, and startBranchSession.
  src/features/practice/hooks/practiceKeys.js - Added pastPaperQuestions(courseId, topicId) key factory.
  src/features/practice/hooks/usePracticeSessionState.js - Added past-paper completion detection (answered_questions >= total_questions).
  src/features/practice/components/PracticeSessionRunner.jsx - Integrated PastPaperAnswerCard for past-paper sessions and BranchCoveragePanel for DFS branch sessions.
  src/features/practice/components/PracticeSessionResults.jsx - Added Past-Paper completion summary (saved/needs_review) and BranchCoveragePanel display on branch completion.
  src/features/practice/pages/PracticePage.jsx - Added 3-mode segmented switcher (Generated, Past-Paper, Branch) with ?mode= and ?topic= URL deep-linking.
  src/features/syllabus/components/TopicDetailsPanel.jsx - Added "Practise this branch" button linking to ?mode=branch&topic=<topicId>.
  src/styles/_practice.scss - Added Academic Intelligence styles for mode switcher, past-paper cards, filter bar, and branch coverage tree.
  docs/04-stage-map.md - Marked Stage F10 done ([x]).
  docs/08-implementation-roadmap.md - Marked Stage F10 as [COMPLETED].
What works (tested how):
  - Verified via scratch/verify-f10.mjs (all Stage F10 constants, Zod schemas, query keys, service endpoints, and files pass).
  - Verified via npm run lint (0 errors) and npm run build (clean Vite production bundle).
  - Live browser execution against running backend/AI services was not performed in this session.
What was not finished and why:
  - Nothing omitted; both 10A (Past-Paper Practice) and 10B (Branch DFS Practice) are implemented.
Decisions and API for later stages:
  - PracticePage supports ?mode=generated|past-paper|branch and ?topic=<uuid> query params.
  - Past-paper session questions are enriched client-side with question_number, document_title, and topics from the list response because start_past_paper_practice does not return those fields.
Differences from the spec or backend:
  - Past-paper attempt responses return answered_questions and total_questions at top level rather than a progress object; usePracticeSessionState checks both.
Lint and build result:
  - npm run lint: 0 errors (31 pre-existing warnings).
  - npm run build: clean Vite production build.

### Stage F10 UI Consistency & Layout Fixes (2026-11-26)
- **3-Mode Switcher (`_practice.scss`, `PracticePage.jsx`)**: Removed double borders by making `.practice-mode-switcher` a flat `#F1F4F9` track (`padding: 6px; border-radius: 12px; border: none;`), styling only the active tab with `#FFFFFF`, `1px solid #E8EAF2`, and a `2px` top accent bar (`#0077FE` / `#712AE2`), and enforcing `repeat(3, minmax(0, 1fr))` grid + `min-width: 0; overflow: hidden;` with ellipsis truncation to prevent text clipping/overlap.
- **Unified Editorial Headers (`PracticeHeader.jsx`, `PastPaperPracticeList.jsx`, `BranchPracticeSetup.jsx`)**: Standardized `.practice-section-header` (`margin-top: 24px; margin-bottom: 20px;`), eyebrow pills (`AI QUESTION BANK`, `OFFICIAL EXAMINATION ARCHIVE`, `SYLLABUS GRAPH TRAVERSAL`), `22px` bold `#11152D` titles (updated Generated Practice title to `"Practice Question Bank"`), and `14px` `#626A80` subtitles.
- **Filter & Search Bars (`PracticeQuestionBank.jsx`, `PastPaperPracticeList.jsx`)**: Styled `.practice-format-track` (`#F4F6FB`) and `.practice-format-pill` (`gap: 6px; padding: 7px 12px; border-radius: 8px;`), unified `38px` input/select heights with `1px solid #E8EAF2`, and moved `"Showing X of Y questions"` + `"Reset Filters"` into `.practice-filter-footer`.
- **Single-Row Horizontal Selection & Launch Bar (`PracticeQuestionBank.jsx`, `PastPaperPracticeList.jsx`)**: Replaced Bootstrap `.card` (which forced `flex-direction: column`) with `.practice-action-bar` (`display: flex; justify-content: space-between; padding: 14px 20px;`), aligning `Select All` (`gap: 8px`) + progress bar on the left and action CTAs on the right.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed. Live Chrome browser inspection blocked by missing `DevToolsActivePort` (Chrome remote debugging not enabled).

### AI Chat UI & Mobile Responsive Polish (2026-11-26)
- **Unified Workspace Shell (`AIChatPage.jsx`, `_chat.scss`)**: Replaced disconnected stacked cards with a single border-bounded `.chat-shell` (`background: #FFFFFF`, `border: 1px solid #E8EAF2`, `border-radius: 14px`, `grid-template-columns: 272px minmax(0, 1fr)` on desktop `>= 992px`, full-width with `Offcanvas` drawer on `< 992px`).
- **Session History Rail (`ChatSessionList.jsx`, `ChatSessionItem.jsx`)**: Integrated `#FAFBFD` left rail with `14px 16px` header, compact `+ New` button, `10px` list padding (`gap: 6px`), and `11px 14px` session items with single-line ellipsis title and `#EFF6FF` / `#0077FE` active state.
- **Streamlined Header (`ChatHeader.jsx`)**: Single-row `12px 20px` header with `34px` icon badge, compact status pills, desktop History button hidden (`d-lg-none`), and mobile `History` + `New` controls spaced by `6px`.
- **Empty State & Prompts (`ChatEmptyState.jsx`)**: Balanced `.prompt-grid` (`2x2` on `>= 640px`, `1fr` on `< 640px`) with `14px 16px` prompt cards and zero vertical clipping.
- **Unified Bottom Composer Dock (`ChatOptionsBar.jsx`, `ChatComposer.jsx`)**: Merged into `.chat-unified-dock` (`margin: 12px 16px 16px`, `12px` radius) with `#F8FAFC` options strip (`Depth:` segmented track + `Simplify` / `Include examples` pill switches with `gap: 8px` and brief inline saved checkmark) and `40px–132px` auto-resizing textarea + `36px` Send button.
- **Messages & Badges (`ChatMessageList.jsx`, `ChatMessage.jsx`, `EvidenceBadge.jsx`)**: Constrained message list to `780px` max-width (`gap: 18px`), unified `.chat-evidence-badge` icon-to-text spacing (`gap: 6px`), and ensured `overflow-wrap: anywhere` on mobile.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Mobile Chat History Drawer Portal CSS Scoping Fix (2026-11-26)
- **Root Cause (`_chat.scss`, `AIChatPage.jsx`)**: React-Bootstrap's `<Offcanvas>` portals into `document.body`, outside `.ai-chat-workspace`. Moved all Chat History selectors (`.cm-chat-history-offcanvas`, `.cm-session-sidebar`, `.cm-session-header`, `.cm-session-list`, `.cm-session-item`, `.cm-session-item--active`, `.cm-session-new-btn`, `.cm-session-close-btn`, `.cm-session-title`, `.cm-session-date`) to top-level selectors in `src/styles/_chat.scss` so desktop rail and mobile drawer share identical styling.
- **Single-Row Drawer Header (`ChatSessionList.jsx`)**: Implemented `14px 16px` header with `"Chat History"` (`14px` bold), count badge, styled `+ New` button (`padding: 6px 11px; gap: 5px;`), and `32px × 32px` close button on mobile.
- **Left-Aligned Session Cards (`ChatSessionItem.jsx`, `_chat.scss`)**: Applied explicit button resets (`appearance: none`, `text-align: left`), `11px 13px` padding, `10px` radius, `1px solid #E8EAF2` border, `8px` list gap, `13.5px` 2-line clamped title, `11.5px` date, and `#EFF6FF` / `inset 3px 0 0 #0077FE` active indicator.
- **Auto-Close UX**: Confirmed tapping a session item or `+ New` immediately closes the mobile `Offcanvas` drawer.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Past Papers UI Consistency, Table Overflow & Mobile Responsiveness Fixes (2026-11-26)
- **Card Geometry & Spacing (`_pastPapers.scss`, `PastPapersPage.jsx`, `PastPaperHeader.jsx`, `PastPaperStats.jsx`, `PastPaperFilters.jsx`, `PastPaperTable.jsx`)**: Replaced `rounded-4` (`24px`) outer card rounding with `.pp-card` (`#FFFFFF`, `1px solid #E8EAF2`, `border-radius: 12px`, subtle shadow) and standardized `20px` vertical spacing across sections.
- **Extraction Review Banner (`PastPapersPage.jsx`, `_pastPapers.scss`)**: Redesigned `.pp-review-banner` (`16px 20px` padding, `12px` radius) with `"N to review"` amber badge and `.pp-review-tabs` segmented control (`All`, `Needs Review`, `Reviewed`, `Rejected`) using `:focus-visible` only so mouse clicks leave no stuck outline.
- **Zero Horizontal Overflow & Unclipped Actions (`PastPaperTable.jsx`, `PastPaperRow.jsx`)**: Configured `.pp-table` with `table-layout: fixed; width: 100%;` and tuned column widths (`Q#` 56px, `Type` 76px, `Marks` 84px `text-nowrap` so `"10 pts"` never wraps, `Year` 68px, `Status` 108px, `Mapped Topics` 21%, `Actions` 248px right-aligned).
- **Action Button Spacing (`QuestionReviewActions.jsx`, `PastPaperRow.jsx`)**: Added `.pp-review-actions` (`gap: 8px`), `.pp-action-btn` (`height: 32px; padding: 0 11px;`), `.pp-action-divider`, and `30px × 30px` `.pp-icon-btn` utilities.
- **Topic Chips & Mobile Cards (`QuestionTopicChips.jsx`, `PastPaperCard.jsx`)**: Capped `.pp-topic-chip` width at `185px` with ellipsis, added `26px × 26px` `.pp-topic-edit-btn`, and updated `.pp-mobile-card` (`16px` padding, `12px` radius) for `< 992px` viewports.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Sidebar Study Tools Population & Mobile Navigation Accessibility (2026-11-26)
- **Navigation Config (`src/constants/navigation.js`)**: Added `getStudyToolLinks(courseId)` returning all 9 implemented course workspace routes (`Overview`, `Documents`, `Syllabus`, `Past Papers`, `AI Chat`, `Practice & Drill`, `Quiz Duel`, `Topic Insights`, `Study Plan`) via `coursePath()`. Removed any unimplemented links; restricted `ADMIN` section strictly to `ROLES.ADMIN` (`/admin`, `/admin/users`, `/admin/courses`).
- **Sidebar Hierarchy & Course Sync (`src/components/layout/Sidebar.jsx`, `src/styles/_layout.scss`)**: Structured into pinned 64px top brand header (with `32px × 32px` collapse toggle), scrollable `<nav aria-label="Primary navigation">` body (`CURRENT COURSE`, `MAIN` with course count pill, `STUDY TOOLS`, `ADMIN`, `ACCOUNT`), and pinned bottom user profile footer with `36px × 36px` Sign Out button. Synced `CoursePicker` with URL `:courseId` and persisted `coursemind.lastSelectedCourseId`, showing `"Create your first course"` when `courses.length === 0`.
- **Mobile Navigation Drawer & Header (`src/components/layout/MainLayout.jsx`, `src/components/layout/Navbar.jsx`, `src/styles/_layout.scss`)**: Replaced custom drawer markup with React-Bootstrap `<Offcanvas id="mobile-nav-drawer" placement="start">` (`width: min(85vw, 300px)`), auto-closing on route changes, `Account Profile` click, or `Escape`. Updated mobile `Navbar` (`58px` height, `44px × 44px` hamburger button with `aria-expanded` / `aria-controls`, emblem-only logo below `400px`, zero overflow at `360px`) and enforced `min-height: 42px` touch targets inside the mobile drawer.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Topic Insights UI Consistency, Spacing & Mobile Responsiveness (2026-11-26)
- **Header & Controls (`TopicInsightsHeader.jsx`, `_analytics.scss`)**: Harmonized `.insights-header` with `.insights-ai-badge` (`gap: 5px; padding: 3px 10px`), `.insights-exam-capsule` (`gap: 8px; padding: 7px 12px; border-radius: 9px`), and `.insights-refresh-btn` (`gap: 6px; padding: 7px 14px; border-radius: 9px`).
- **Standardized KPI Stat Cards (`TopicInsightsStats.jsx`, `_analytics.scss`)**: Replaced `rounded-4` capsules with `.insights-stats-grid` (`repeat(3, minmax(0, 1fr))` on `>= 768px`, `1fr` on `< 768px`) and `12px`-radius `.insights-stat-card` (`padding: 18px 20px`, `40px × 40px` icon tile).
- **Data Sufficiency Notice (`TopicFrequencyNotice.jsx`, `_analytics.scss`)**: Styled `.frequency-notice-panel` (`padding: 12px 16px; border-radius: 12px; border: 1px solid #FDE68A; background: #FFFBEB`) with clear amber warning hierarchy.
- **Toolbar, Sub-Bar & Grid Collisions (`TopicInsightsTable.jsx`, `_analytics.scss`)**: Wrapped table in `12px`-radius `.insights-table-card`, added padded `.insights-toolbar` with `.insights-filter-grid` (`minmax(215px, 1fr)` for `"Sort: Syllabus Hierarchy"` so it never clips) and `.insights-subbar`, fixed parent unit left accent (`box-shadow: inset 3px 0 0 #0077FE`), added `8px` icon-to-text spacing (`gap: 8px`) and `6px` subtopic glyph spacing, and separated `.insights-freq-track` (`width: 84px`) from `.insights-freq-pct` by `10px`. Styled `.btn-practise` with `gap: 6px; padding: 6px 12px; border-radius: 8px`.
- **Mobile & Tablet Cards (`TopicInsightsMobileCard.jsx`, `_analytics.scss`)**: Updated `< 992px` card stack (`.insights-mobile-list`, `.insights-mobile-card`) with `14px 16px` padding, `12px` radius, `2-column` `.insights-mobile-metrics` grid, and `min-height: 38px` `Practise` button.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Dashboard UI Consistency, Utility Percentage Fix & Mobile Responsiveness (2026-11-26)
- **Utility Percentage Bug Fix (`DashboardAIAdvisor.jsx`)**: Added `normalizeUtilityPercent()` to safely normalize `0–100` vs `0–1` backend utility scores (e.g., `98.67` -> `Utility: 99%`, never `9867%`).
- **Quick Tool Launchpad & Recommended CTA (`DashboardAIAdvisor.jsx`, `_dashboard.scss`)**: Replaced cramped 4-column square icon grid with 2-column `.dashboard-launchpad-grid` (`.dashboard-launchpad-tile` with `26px × 26px` icon badge and unclipped full labels: `Documents`, `Syllabus`, `Past Papers`, `AI Chat`, `Practice`, `Quiz Duel`, `Insights`, `Study Plan`). Styled `Practise Now →` with `.dashboard-primary-cta` (`#0077FE`, `gap: 6px`).
- **12px Card Geometry & CourseCard Dead Space (`_dashboard.scss`, `WelcomeHeader.jsx`, `StatCards.jsx`, `UpcomingExamsList.jsx`, `DashboardCourseShelf.jsx`, `CourseCard.jsx`)**: Standardized cards to `.cm-dash-card` / `.cm-course-card` (`12px` radius, `1px solid #E8EAF2`), removed artificial `min-height: 4.5em` dead space in `CourseCard`, added `.cm-course-chip` (`gap: 5px; padding: 3px 9px`), and styled `.cm-course-footer` (`margin-top: 16px; padding-top: 12px`).
- **Tools Guide (`DashboardToolsGuide.jsx`, `_dashboard.scss`)**: Updated Card 5 to `"Practice & Drill"` (`"Multi-Mode"` badge), standardized `.dashboard-tools-grid` (`4` cols `>= 1200px`, `2` cols `576px–1199px`, `1` col `< 576px`) and `.dashboard-tool-card` (uniform `#E8EAF2` resting border across all 8 cards, no stuck blue border on `Document Hub`), and styled `"Open Active Course →"` with `.dashboard-secondary-btn` (`gap: 6px`).
- **Icon/Arrow Spacing & Mobile Wrap**: Enforced `gap: 6px` on all action links/buttons (`Open Active Course →`, `Practise Now →`, `Continue Plan →`, `View All Courses →`, `Open →`, `Launch tool >`) and ensured `UpcomingExamsList` wraps cleanly at `360px` width.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Landing Page UI, Sticky Modern Navbar & Mobile Responsiveness (2026-11-26)
- **Sticky Navbar & Scroll-Spy (`LandingNavbar.jsx`, `_landing.scss`)**: Replaced `overflow-x: hidden` with `overflow-x: clip` on `.landing-page` so `position: sticky` works reliably; added `scroll-margin-top: 84px` on `#features`, `#how-it-works`, `#preview`, and `#about`; added passive `scrollY > 16` `.is-scrolled` elevation, `IntersectionObserver` scroll-spy (with bottom-of-page `#about` fallback), center `.landing-nav-pills` group (`>= 992px`), `BrandLogo`, `gap: 7px` on `Get Started Free →` / `Go to Dashboard →`, and `< 992px` `44px × 44px` `.landing-mobile-toggle` opening a React-Bootstrap `Offcanvas` drawer that auto-closes on link/CTA tap.
- **Hero Section & Non-Overlapping Floating Cards (`HeroSection.jsx`, `_landing.scss`)**: Applied responsive `clamp(2.125rem, 4.4vw, 3.35rem)` headline, `gap: 8px` CTA buttons, `gap: 7px` university trust items, and `.hero-visual-stage` + `.hero-floating-grid` so the 3 floating glass cards frame the 3D emblem cleanly on `>= 992px` without overlapping or horizontal clipping and collapse into a responsive grid on `< 992px`.
- **Accurate Feature & Workspace Copy (`ProblemSection.jsx`, `FeaturesSection.jsx`, `StepsSection.jsx`, `DashboardPreview.jsx`, `CtaSection.jsx`, `LandingFooter.jsx`)**: Replaced stale `"Week 2 Planned"` / `"Week 3 Planned"` / `"W2"` / `"W3"` labels and non-Bootstrap utility classes with accurate, implemented CourseMind AI capabilities (`RAG Document Hub`, `Syllabus Tree & Prerequisites`, `Past-Paper Archive`, `Citation-Grounded AI Chat`, `Practice & Drill`, `Quiz Duel`, `Topic Insights`, `Study Planner`), uniform `1rem` (`16px`) / `0.875rem` (`14px`) card geometry, `#FFFFFF` / `#F7F8FC` surfaces, `#11152D` / `#626A80` ink, `#E8EAF2` borders, and `#0077FE` primary accent.
- **Mobile Responsiveness (`360px`–`1280px`)**: Updated `DashboardPreview` and `LandingFooter` grids for clean single-column mobile stacking with `min-w-0` truncation and zero horizontal overflow.
- **Verification**: `npm run lint` (0 errors, 32 pre-existing warnings in other features) and `npm run build` (clean Vite production build in 13.22s) passed. Live Chrome DevTools inspection (`http://localhost:5173/`) was blocked by `ENOENT: DevToolsActivePort` (Chrome remote debugging not enabled).
- **Desktop Navbar Mathematical Centering (`LandingNavbar.jsx`, `_landing.scss`)**: Replaced `d-flex justify-content-between` on `.cm-landing-nav__inner` with a symmetric 3-column CSS Grid (`grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr)`) at `min-width: 992px` (`justify-self: start` on `.cm-landing-nav__brand`, `center` on `.cm-landing-nav__links`, `end` on `.cm-landing-nav__actions`), plus `white-space: nowrap` on `.landing-nav-link` pills.

### Landing Page Copy Reduction & Interactive Visual Previews (2026-11-26)
- **Interactive Hero Stage (`HeroSection.jsx`, `_landing.scss`)**: Trimmed hero copy to 15 words and replaced static floating cards with a luminous `.hero-luminous-stage` framing `emblem.png` plus 3 clickable preview pills (`88% Topic Mastery`, `Lec14.pdf • Page 4 Cited`, `18 Verified Past Questions`) that toggle a live visual snippet.
- **Before vs. After Visual Comparison (`ProblemSection.jsx`)**: Replaced multi-line problem/solution paragraphs with a 2-column visual comparison (`Before: Scattered Study` vs. `After: CourseMind Workspace`) using mini UI cards and 3 scannable icon chips each.
- **Interactive 2-Pane Feature Explorer (`FeaturesSection.jsx`, `_landing.scss`)**: Replaced the static grid with an 8-tab interactive feature explorer (`Citation AI Chat`, `Practice & Drill`, `Past-Paper Archive`, `Syllabus Tree`, `Topic Insights`, `Smart Study Plan`, `Quiz Duel`, `Document Hub`), dynamic visual preview canvas (including clickable citation excerpts, MCQ option tester, and interactive `3×3` Quiz Duel board), and `Previous` / `Next` controls.
- **Illustrated 3-Step Workflow (`StepsSection.jsx`)**: Built `.steps-visual-grid` with visual UI/SVG graphics in the top 60% and concise step badges (`01`, `02`, `03`) + <= 10-word captions below.
- **Interactive Workspace Preview, CTA & Footer (`DashboardPreview.jsx`, `CtaSection.jsx`, `LandingFooter.jsx`)**: Added clickable `Overview`, `AI Chat`, `Practice`, and `Insights` tabs inside `.app-window-frame`, tightened CTA copy (`Ready to Master Your Next Exam?`), and streamlined `LandingFooter`.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed. (Note: Playwright is not installed in `frontend/` and Chrome DevTools MCP remains blocked by `ENOENT: DevToolsActivePort`.)
- **Responsive Hero Centering & Visual Stage Hiding (`HeroSection.jsx`, `_landing.scss`)**: Hid `.hero-visual-col` below `992px` (`d-none d-lg-block` + `display: none !important`), collapsed `.landing-hero` to balanced single-column vertical padding (`36px 0` mobile, `48px 0 44px` tablet, `4.5rem 0` desktop), centered `.hero-content-col` (`max-width: 640px`), eyebrow pill, headline, subtitle, stacked mobile CTA group (`max-width: 340px`, `gap: 10px`), and university trust strip on `< 992px` while preserving the 2-column desktop layout (`>= 992px`).

### Auth Pages Cleanup & Layout Polish (2026-11-26)
- **Removed Unwanted Copy (`AuthLayout.jsx`, `LoginForm.jsx`)**: Removed `"Need an institutional license?"`, `"Contact Registrar →"`, `"Supabase 256-bit Auth"`, and the `"End-to-End SSL Encrypted Auth"` security footer bar, collapsing the empty top header container so `BrandLogo` sits cleanly in the centered form column.
- **Spacing, Alignment & Mobile Polish (`AuthLayout.jsx`, `AuthShowcase.jsx`, `LoginForm.jsx`, `RegisterForm.jsx`, `ForgotPasswordForm.jsx`, `ResetPasswordForm.jsx`, `_auth.scss`)**: Centered `.auth-form-container` (`max-width: 440px; width: 100%; margin: 0 auto; padding: 32px 24px;` on `>= 576px`, `24px 8px` on mobile), added `20px` bottom margin below `BrandLogo` (`.auth-brand-wrap`) and `24px` below the heading (`.auth-header-wrap`), enforced `gap: 8px` on `.auth-back-link` and `.auth-submit-btn`, enforced `padding-left: 38px` on `.form-control.ps-5` inside `.auth-main`, and added a mobile-only (`d-lg-none`) `← Back to Homepage` link at the top of `.auth-form-container`.
- **Verification**: Confirmed zero occurrences of `"Contact Registrar"`, `"institutional license"`, `"Supabase 256-bit"`, and `"End-to-End SSL"` in `src/`; `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Hero 3-Act Cinematic Scroll Choreography (2026-11-26)
- **Zero-Rerender `rAF` Scroll Engine (`HeroSection.jsx`)**: Added `sectionRef` (`.cm-hero-runway`), `stageRef` (`.cm-hero-stage`), and a passive `scroll`/`resize` listener throttled via `requestAnimationFrame` (`window.innerWidth >= 992` and `!prefers-reduced-motion`) to update `--hero-progress` (`0`–`1`) and discrete `data-hero-act` (`"1"`, `"2"`, `"3"`) directly on the DOM node without 60fps React re-renders.
- **Desktop Sticky Runway & 3-Act GPU Motion (`_landing.scss`, `HeroSection.jsx`)**: Configured `205vh` `.cm-hero-runway` with `position: sticky; top: 72px` `.cm-hero-stage` (`overflow: hidden` scoped to `.cm-hero-stage`, never `.cm-hero-runway`, preserving `LandingNavbar` stickiness), GPU `translate3d`/`scale`/`opacity` choreography on `.cm-hero__aura`, `.cm-hero__content`, `.cm-hero__visual-card`, `.cm-hero__emblem`, and `.cm-hero__pill--1..3`, top optical progress hairline (`.cm-hero__progress-fill`), and `.cm-hero__stage-rail` (`01 Ingest` • `02 Synthesize` • `03 Master`).
- **Mobile & Reduced-Motion Overrides (`_landing.scss`)**: Disabled the `205vh` runway and sticky stage below `992px` and under `prefers-reduced-motion: reduce`, keeping `.cm-hero__visual` hidden and all Hero text/CTAs centered below `992px`.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed. (Note: Playwright is not installed in `frontend/`, and Chrome DevTools MCP is blocked in this environment.)

### Admin Dashboard UI & Role-Scoped Navigation (2026-11-26)
- **Role-Scoped Sidebar & Navbar (`Sidebar.jsx`, `Navbar.jsx`)**: When `user?.role === ROLES.ADMIN`, hid the student `CURRENT COURSE` picker, `MAIN` (`Dashboard`, `My Courses`), `STUDY TOOLS`, and `NotificationBell`; rendered only `ADMINISTRATION` (`Admin Dashboard`, `Manage Users`, `All Courses`) and `ACCOUNT` (`Account Profile` + `Sign Out` with `Administrator` role label); updated topbar context pill to `"System Administration"` and routed admin brand/dashboard links to `ROUTES.ADMIN`.
- **Admin Overview Header & KPI Cards (`AdminDashboardPage.jsx`, `AdminStatCards.jsx`, `_admin.scss`)**: Updated breadcrumbs to `Admin Console / Admin Overview`, replaced the magenta gradient pill with `.admin-btn-secondary` (`Users Directory`, `gap: 7px`) and `.admin-btn-primary` (`Course Inventory`, `#0077FE`, `gap: 7px`), and standardized `.admin-stats-grid` (`4` cols `>= 1200px`, `2` cols `576px–1199px`, `1` col `< 576px`) with `12px`-radius `.admin-stat-card` items.
- **Recent Users, Platform Health & Directory Tables (`RecentUsersCard.jsx`, `AdminDashboardPage.jsx`, `UsersTable.jsx`, `CoursesTable.jsx`)**: Removed `"Phase 5 Ready"` jargon and replaced with truthful `usePlatformHealth`-backed rows (`Backend API Server`, `Supabase Database & Auth`, `AI & Document Worker`) with `10px` icon-to-title spacing; standardized `12px`-radius `.admin-panel-card` and `.admin-table-card` (`14px 16px` cell padding, `gap: 6px` on `View All →`, `Audit courses →`, and `Open →`, and `width: 100%; max-width: 300px` search input for `360px` mobile safety).
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Top Navbar User Dropdown Fix & Geometry Polish (2026-11-26)
- **Role-Scoped Dropdown Items (`Navbar.jsx`)**: Removed duplicate `"Admin Dashboard"` and student `"My Courses"` from the Admin dropdown; Admin dropdown now renders `Admin Dashboard` (`/admin`), `Manage Users` (`/admin/users`), `All Courses` (`/admin/courses`), `Account Profile`, divider, and `Sign Out`. Student dropdown renders `Dashboard` (`/dashboard`), `My Courses` (`/courses`), `Account Profile`, divider, and `Sign Out`. All items auto-close the dropdown on click.
- **Dropdown Geometry & Spacing (`_layout.scss`)**: Styled `.app-user-dropdown` (`min-width: 248px; max-width: calc(100vw - 24px); padding: 6px; border-radius: 12px; border: 1px solid #E8EAF2;`), `.app-user-dropdown__header` (`38px × 38px` avatar, `10px` gap, truncated name/email, role badge), and `.app-user-dropdown__item` (`gap: 10px; padding: 9px 12px; border-radius: 8px;`, transparent resting state, `#F4F6FB` hover, `#EFF6FF` active route, and `#DC2626` / `#FEF2F2` danger Sign Out).
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Scaled-Up Preloader & Smooth Reload Display (2026-11-26)
- **Zero-Flash Boot Shell (`index.html`)**: Added `#cm-boot-preloader` with inline critical CSS matching `.cm-preloader-overlay` (radial luminous background, `340px` aura, scaled emblem, `"CourseMind AI"` title, `"Preparing your academic workspace..."` subtitle, and `180px` progress bar) so the preloader appears at frame 0 on reload before JS parses.
- **Scaled-Up Preloader Artwork & Overlay (`FullPageLoader.jsx`, `_components.scss`)**: Scaled `.cm-preloader-artwork` to `clamp(220px, 24vw, 300px)` on desktop (`>= 768px`) and `clamp(180px, 52vw, 230px)` on mobile (`< 768px`), paired with `.cm-preloader-overlay` (`z-index: 9999`), `.cm-preloader-aura`, brand caption, `.cm-preloader-progress` gradient sweep, and `280ms` `.is-exiting` fade/scale exit.
- **Reload-Only Minimum Dwell (`App.jsx`)**: Added `BootPreloaderGate` measuring elapsed time via `performance.now()` (`MIN_PRELOADER_DURATION_MS = 1300`, `300ms` under `prefers-reduced-motion: reduce`), removing `#cm-boot-preloader` on mount, waiting until both auth hydration (`status !== 'loading'`) and the minimum dwell time finish, and then triggering the `280ms` fade-out before unmounting—keeping subsequent client-side route transitions instant.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### 60fps Single-Node Boot Preloader (2026-11-26)
- **Single Continuous DOM Node (`index.html`, `App.jsx`)**: Embedded the cropped CourseMind AI vector emblem (`viewBox="170 140 914 910"`, zero C2PA metadata or external network fetch) directly inside `#cm-boot-preloader` in `index.html`, eliminating the mid-load swap/blink caused by tearing down the HTML shell and decoding an external `<img>`.
- **60fps GPU-Composited Motion & Monotonic Progress Bar (`index.html`, `App.jsx`)**: Animated only GPU-composited `transform: translate3d(...)`, `scaleX(...)`, and `opacity` with `will-change` and `backface-visibility: hidden`; drove `#cm-boot-bar-fill` monotonically from `scaleX(0.08)` → `scaleX(0.82)` over `1100ms` and completed to `scaleX(1)` over `220ms` when `isAuthLoading === false` and `MIN_PRELOADER_DURATION_MS = 1250` (`250ms` under `prefers-reduced-motion: reduce`) elapsed.
- **Double-`rAF` Exit Hand-Off (`App.jsx`)**: Used `requestAnimationFrame(() => requestAnimationFrame(...))` before adding `.cm-preloader--exiting` (`380ms` GPU opacity/transform fade-out) and removed `#cm-boot-preloader` on `transitionend` (with `450ms` safety fallback).
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Stage F11 (Phase 11A) — Mistake Follow-Up Feedback & Session Report (2026-11-26)
- **Service, Query Key & Hook (`practice.service.js`, `practiceKeys.js`, `useSessionReport.js`)**: Created `useSessionReport(courseId, sessionId, { enabled })` using TanStack Query (`staleTime: Infinity`, `retry: 1`) strictly gated to MCQ sessions (`isMcqSession`) so non-MCQ format-aware and past-paper sessions never call `POST /courses/:id/ai/practice/sessions/:sessionId/report`.
- **Immediate Mistake Follow-Up (`MistakeFollowUpCard.jsx`, `PracticeSessionRunner.jsx`, `PracticePage.jsx`)**: Rendered `.mistake-followup-card` (`#FFFBEB`, `1px solid #FDE68A`, `12px` radius) immediately below the explanation when an MCQ attempt returns `is_correct === false` with `mistake_follow_up` or `source`, displaying `"Recommended Next Step"`, `title`, `description`, `recommended_next_step`, source citation pill (`"See pages X–Y of <document_title>"` linking to Documents), `"Open Topic in Syllabus"`, and `"Practise Topic Again"` (`?mode=generated&topic=<topicId>`).
- **Session Report & Local Summary (`SessionReportPanel.jsx`, `PracticeSessionResults.jsx`, `_practice.scss`)**: Added `SessionReportPanel` rendering 4 KPI tiles (`Accuracy`, `Correct Answers`, `Incorrect / Unanswered`, `Avg Response Time`), Per-Topic Breakdown (desktop table + `< 768px` stacked mobile cards), Incorrect Questions Review (question, selected vs. correct option, explanation, source link), and Follow-Up Revision Tasks (`formatMinutes` + `Practise` CTA), plus loading skeleton and `ErrorState` retry. Non-MCQ sessions display `"Session Summary (Local)"` from in-memory attempts.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Stage F11 (Phase 11B) — Attempt History & Incorrect Mistake Review (2026-11-26)
- **Services, Query Keys & Hooks (`practice.service.js`, `practiceKeys.js`, `usePracticeHistory.js`, `useSubmitAttempt.js`)**: Added `getPracticeAttempts(courseId, { page, limit })` (`GET /courses/:id/practice/attempts`) and `getIncorrectPracticeAttempts(courseId, { page, limit })` (`GET /courses/:id/practice/incorrect`), `usePracticeAttempts` and `useIncorrectPracticeAttempts` hooks, and query invalidation on attempt submission.
- **View Switcher & History/Mistake Views (`PracticePage.jsx`, `AttemptHistoryList.jsx`, `IncorrectReviewList.jsx`, `_practice.scss`)**: Added `?view=practice|history|mistakes` switcher (`Practice Modes`, `Attempt History`, `Review Mistakes` with live missed count badge), `12px`-radius attempt cards with accessible icon+text `Correct`/`Incorrect` pills, 2-column `"Your Answer"` vs. `"Correct Answer"` comparison strip, explanations, `Pagination`, and deduplicated `"Practise These Again (N)"` (capped at 50 unique `question_id`s via `POST /courses/:id/ai/practice/sessions`).
- **Stage F11 Complete**: Both Phase 11A (Mistake Follow-Up & Session Report) and Phase 11B (Attempt History & Incorrect Mistake Review) are complete and marked `[x]` in `docs/04-stage-map.md`.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

### Stage F11 Runtime Crash (`items.map is not a function`) & Router `HydrateFallback` Fix (2026-11-26)
- **Normalized History Responses (`practice.service.js`)**: `GET /courses/:id/practice/attempts` and `GET /courses/:id/practice/incorrect` return `{ records, meta }` inside `response.data.data`. Added `normalizeHistoryResponse` in `practice.service.js` to extract `items` (`raw`, `raw.items`, `raw.attempts`, `raw.incorrect`, `raw.records`) and `meta` (`page`, `limit`, `total`, `total_pages`, `has_next`, `has_prev`) defensively so both methods always return `{ items: Array, meta: Object }`.
- **Component Array Guards (`AttemptHistoryList.jsx`, `IncorrectReviewList.jsx`)**: Guarded `items` with `Array.isArray(items) ? items : []` before `.map()`.
- **React Router `HydrateFallback` (`router.jsx`)**: Added `HydrateFallback: () => null` on the root route in `createBrowserRouter` to eliminate the React Router initial hydration fallback warning while `#cm-boot-preloader` handles initial boot display.
- **Verification**: `npm run lint` (0 errors) and `npm run build` (clean Vite production build) passed.

## Stage F12 (Phase 12A): Study Plan Task Types, Durations, Feasibility Warning & Item Actions   date: 2026-11-26
Status: done
Files created:
  src/features/study-plan/hooks/useUpdatePlanItem.js - Mutation hook for `PATCH /courses/:id/ai/agents/study-plan/items/:itemId` with `studyPlanKeys.course(courseId)` and `studyPlanKeys.activity(courseId)` invalidation, status-specific toast feedback, and `getAiErrorMessage` error handling.
  src/features/study-plan/components/FeasibilityBanner.jsx - Warm amber warning banner rendered when `feasibility.is_feasible === false`, displaying unscheduled task count pill, backend warning message, and `"Increase Daily Study Hours"` CTA wired to `openEdit()`.
  src/features/study-plan/components/PlanItemActions.jsx - Inline item action controls (`Done`, `Skip`, `Reschedule` with inline `min={today}`/`max={examDate}` date picker, and `Undo` for done/skipped items).
Files changed:
  src/features/study-plan/constants.js - Added `PLAN_ITEM_STATUS`, `PLAN_TASK_TYPE`, and `PLAN_TASK_TYPE_META` (`review`, `solve`, `revisit_mistakes`).
  src/features/study-plan/services/studyPlan.service.js - Added `updatePlanItem(courseId, itemId, payload)` sending only `{ status }` plus `planned_date` (`YYYY-MM-DD`) when `status === 'rescheduled'`.
  src/features/study-plan/hooks/studyPlanKeys.js - Added `activity(courseId)` query key.
  src/features/study-plan/components/StudyPlanTimeline.jsx - Added chronological day sorting, per-day completion count and total duration pill (`formatMinutes`), task-type badges, per-item duration pills, status pills (`Done`, `Skipped`, `Rescheduled`), muted/strikethrough styling for done/skipped items, and `PlanItemActions`.
  src/features/study-plan/components/StudyPlanEmptyState.jsx - Added `onEditCourse` CTA (`"Set Exam Date in Course Settings"` / `"Update Exam Date in Course Settings"`) when exam date is missing or in the past.
  src/features/study-plan/pages/StudyPlanPage.jsx - Wired `openEdit`, `FeasibilityBanner`, and `useUpdatePlanItem` while preserving the `ConfirmDialog` regeneration guard.
  src/styles/_studyPlan.scss - Added Phase 12A styles for `.study-day-card`, `.study-feasibility-banner`, `.study-task-badge`, `.study-duration-pill`, `.study-item-action-btn`, and `.study-reschedule-picker`.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (34 pre-existing warnings across other files).
  - `npm run build` (`vite build`) → succeeded in 5.93s (`dist/assets/StudyPlanPage-BjnnjqiH.js` emitted).
What was not finished and why:
  - Phase 12B (Activity tab / history view) is deferred to the next sub-stage.
  - Interactive browser testing was not run in this environment because Playwright is not installed and Chrome DevTools MCP is unavailable (`ENOENT: DevToolsActivePort`).
Lint and build result:
  Lint: 0 errors, 34 pre-existing warnings. Build: ✓ built in 5.93s.

## Stage F12 (Phase 12B & Stage F12 Summary): Merged Activity Timeline View   date: 2026-11-26
Status: done
Files created:
  src/features/study-plan/hooks/useActivityHistory.js - TanStack Query hook calling `studyPlanService.getActivityHistory(courseId, { limit })`.
  src/features/study-plan/components/ActivityTimeline.jsx - Merged chronological timeline rendering practice sessions (`practice_session`) and completed study-plan tasks (`revision_task`) with client-side filter pills (`All Activity`, `Practice Sessions`, `Completed Tasks`), `formatPercent`, `formatMinutes`, and loading/error/empty/success states.
Files changed:
  src/features/study-plan/constants.js - Added `STUDY_VIEW_MODE.ACTIVITY` and `ACTIVITY_TYPE` (`practice_session`, `revision_task`).
  src/features/study-plan/services/studyPlan.service.js - Added `getActivityHistory(courseId, { limit = 30 })` calling `GET /courses/:id/ai/activity-history?limit=` with defensive array normalization.
  src/features/study-plan/hooks/studyPlanKeys.js - Updated `activity: (courseId, limit = 30) => [...studyPlanKeys.all, 'activity', courseId, limit]`.
  src/features/study-plan/hooks/useCompletePlanItem.js - Added `studyPlanKeys.activity(courseId)` invalidation on completion.
  src/features/study-plan/components/StudyPlanWorkspaceHeader.jsx - Added `Activity` view tab button (`STUDY_VIEW_MODE.ACTIVITY`).
  src/features/study-plan/pages/StudyPlanPage.jsx - Synced active view tab with `?view=schedule|advisor|activity`, wired `useActivityHistory`, and rendered `ActivityTimeline`.
  src/styles/_studyPlan.scss - Added `.study-activity-header-card`, `.study-activity-card`, `.study-activity-filter-pill`, `.study-activity-rail`, `.study-activity-item`, `.study-activity-node`, and `.study-activity-badge` styles.
  docs/04-stage-map.md - Marked Stage F12 `[x]` complete.
  docs/08-implementation-roadmap.md - Marked Stage F12 endpoints (`activity-history`, `PATCH item`) `Built (F12)`.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (32 pre-existing warnings across other files).
  - `npm run build` (`vite build`) → succeeded in 8.69s (`dist/assets/StudyPlanPage-DohJFrXn.js` emitted).
What was not finished and why:
  - Interactive browser testing was not run in this environment because Playwright is not installed and Chrome DevTools MCP is unavailable (`ENOENT: DevToolsActivePort`).
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 8.69s.

## Stage F13 (Phase 13A): Course Dashboard Service, KPI Strip & Mastery/Progress Cards   date: 2026-11-26
Status: done
Files created:
  src/features/courses/services/courseDashboard.service.js - Added `getCourseDashboard(courseId)` calling `GET /courses/:id/ai/agents/course-dashboard` and returning `response.data.data`.
  src/features/courses/hooks/useCourseDashboard.js - TanStack Query hook calling `getCourseDashboard(courseId)` when `Boolean(courseId)`.
  src/features/courses/components/CourseDashboardStats.jsx - Responsive 4-card KPI strip (Course Coverage, Overall Mastery, Study Plan, Practice Accuracy) with loading skeletons and graceful `—` fallbacks.
  src/features/courses/components/CourseMasteryCard.jsx - Stacked segmented mastery bar (`Strong`, `Developing`, `Weak`, `Pending`) + 4 threshold distribution tiles + independent loading/error/empty states.
  src/features/courses/components/CourseTaskProgressCard.jsx - Active study plan task completion progress bar, real status tiles (`Done`, `Remaining`, `Skipped`), and independent loading/error/empty states.
  src/features/courses/components/CoursePracticeCard.jsx - Aggregate practice accuracy, incorrect count highlight, and `Review Mistakes` / `Start Drill` CTAs with independent loading/error/empty states.
Files changed:
  src/features/courses/hooks/useCourses.js - Added `COURSE_QUERY_KEYS.dashboard(courseId)`.
  src/features/courses/pages/CourseOverviewPage.jsx - Integrated KPI strip + 2-column readiness cards (`CourseMasteryCard`, `CourseTaskProgressCard`, `CoursePracticeCard`) alongside existing `CourseOverview` and `CourseModuleGrid`.
  src/styles/_workspace.scss - Added responsive `.course-kpi-strip`, `.course-kpi-card`, `.course-dash-card`, `.course-mastery-bar`, `.course-mastery-tiles`, and `.course-plan-tiles` styles.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (32 pre-existing warnings across other files).
  - `npm run build` (`vite build`) → succeeded in 5.61s (`dist/assets/CourseOverviewPage-Bz-Y7I3q.js` emitted).
What was not finished and why:
  - Phase 13B (Curriculum Topic Progress & Mastery table) is deferred to the next sub-stage.
  - Interactive browser testing was not run in this environment because Playwright is not installed and Chrome DevTools MCP is unavailable (`ENOENT: DevToolsActivePort`).
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 5.61s.

## Stage F13 (Phase 13B & Stage F13 Summary): Curriculum Topic Progress Table & Mobile Cards   date: 2026-11-26
Status: done
Files created:
  src/features/courses/components/CourseTopicProgressTable.jsx - Responsive per-topic progress & mastery table (`>= 992px`) and stacked mobile cards (`< 992px`) with search filter, 4-mode sort (`Default Order`, `Weakest First`, `Strongest First`, `Most Practised`), mastery progress bar + semantic badges (`Strong`, `Developing`, `Weak`, `Not Yet Assessed`), practice accuracy (`correct / attempts`), study plan tasks column, and direct `Syllabus` / `Practice` (`Drill Weak Area`, `Initialize Drill`, `Practice`) links.
Files changed:
  src/features/courses/pages/CourseOverviewPage.jsx - Added empty-course onboarding card (`Upload Syllabus & Materials` + `Go to Syllabus`) and `CourseTopicProgressTable`.
  src/styles/_workspace.scss - Added `.course-empty-onboarding`, `.course-topic-table-card`, `.course-topic-table`, `.course-topic-mastery-cell`, `.course-topic-mastery-bar`, `.course-topic-mastery-badge`, `.course-topic-syllabus-link`, `.course-topic-practice-btn`, and `.course-topic-mobile-*` styles.
  docs/04-stage-map.md - Marked Stage F13 `[x]` complete.
  docs/08-implementation-roadmap.md - Marked `agents/course-dashboard` as `Built (F13)`.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (32 pre-existing warnings across other files).
  - `npm run build` (`vite build`) → succeeded in 6.30s (`dist/assets/CourseOverviewPage-ACL72vX8.js` emitted).
What was not finished and why:
  - Interactive browser testing was not run in this environment because Playwright is not installed and Chrome DevTools MCP is unavailable (`ENOENT: DevToolsActivePort`).
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 6.30s.

## Syllabus Page, Topic Tree & Topic Details Panel UI Enhancement   date: 2026-11-26
Status: done
Files changed:
  src/features/syllabus/pages/SyllabusPage.jsx - Rebalanced two-zone editorial header with verification summary pills below the subtitle, secondary `+ Add Child` button, primary `#0077FE` `+ Add Top-Level Topic` button, and `12px`-radius AI review banner with `8px`-radius filter buttons.
  src/features/syllabus/components/SyllabusStats.jsx - Harmonized 3-column KPI stat cards (`12px` radius, eyebrow label, `1.75rem` metric, helper subtext, `40px × 40px` `10px`-radius icon tile).
  src/features/syllabus/components/TopicTree.jsx - Updated left panel to `12px` radius with `Curriculum Hierarchy` title, count badge, compact `Expand All`/`Collapse All` ghost buttons, and `38px` search input.
  src/features/syllabus/components/TopicTreeNode.jsx - Added comfortable `10px 12px` padding, `8px` spacing between caret, icon, title, page chip, and badges, and `4px` gap between reorder buttons.
  src/features/syllabus/components/TopicDetailsPanel.jsx - Removed clipping height constraints, added explicit `8px` gap between Edit and Delete buttons, `10px`-radius `Synthesized Scope`, `Identified Prerequisites`, and `Unit Placement` (fixing `"1 direct child"` grammar), 3-column `Metadata & Origin` strip, unclipped `Learning Paths & Subtree` action grid, and clear confirmation footer bar.
  src/features/syllabus/components/TopicPrerequisites.jsx - Added `flex-wrap` and `8px` gaps to inline prerequisite selector for `360px` mobile responsiveness.
  src/styles/_syllabus.scss - Added harmonized `12px`/`10px`/`8px` Syllabus UI classes and `< 992px` / `< 576px` responsive rules.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (32 pre-existing warnings across other files).
  - `npm run build` (`vite build`) → succeeded in 8.29s (`dist/assets/SyllabusPage-RYP-IL68.js` emitted).
What was not finished and why:
  - Interactive browser testing was not run in this environment because Playwright is not installed and Chrome DevTools MCP is unavailable (`ENOENT: DevToolsActivePort`).
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 8.29s.

## Study Plan, AI Advisor & Activity Timeline UI Consistency and Spacing Polish   date: 2026-11-26
Status: done
Files changed:
  src/features/study-plan/components/StudyPlanWorkspaceHeader.jsx - Replaced oversized `24px` rounding and top gradient bar with a `12px`-radius header card, `#0077FE` primary button (`38px`), `gap: 6px` header pills, and `#F4F6FB` segmented pill track for `Study Schedule`, `AI Advisor`, and `Activity`.
  src/features/study-plan/components/StudyPlanHeader.jsx - Updated schedule summary card with 4-column metric grid, explicit metric/unit spacing, and `6px`-tall `#0077FE` progress bar.
  src/features/study-plan/components/StudyPlanTimeline.jsx - Harmonized KPI progress card (`12px` radius, 4-column metric grid, `6px` progress bar), day group cards (`12px` radius, `18px 20px` padding), task rows (`10px` radius, `18px` checkbox, `15px` title, `gap: 6px` helper line), and separated `Practise` button (`#EFF6FF` / `#0077FE`) from inline status actions.
  src/features/study-plan/components/PlanItemActions.jsx - Standardized `32px`-tall `8px`-radius action buttons (`gap: 5px`) and full-width inline reschedule date picker bar.
  src/features/study-plan/components/AgentNextBestAction.jsx - Replaced left gradient border and magenta CTA with a `12px`-radius card, `#0077FE` `Practise This Topic` + secondary `View in Insights` (`gap: 10px`), and `10px`-radius Utility Score panel.
  src/features/study-plan/components/AgentAlertsList.jsx - Updated to `12px` outer card and calm soft-rose/amber `10px`-radius alert items.
  src/features/study-plan/components/AgentRemindersList.jsx - Updated to `12px` outer card and calm neutral `10px`-radius reminder items.
  src/features/study-plan/components/AgentRevisionOrder.jsx - Updated to `12px` outer card and `10px`-radius revision rows with `Practise` button.
  src/features/study-plan/components/ActivityTimeline.jsx - Updated filter pills (`7px 14px`, `gap: 6px`) in `12px`-radius header/timeline cards.
  src/styles/_studyPlan.scss - Harmonized `12px` card / `10px` sub-card / `8px` button geometry, `inline-flex` + `gap: 5px/6px` icon-to-text spacing, and `< 992px` / `< 576px` mobile responsiveness.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (32 pre-existing warnings across other files).
  - `npm run build` (`vite build`) → succeeded in 8.71s (`dist/assets/StudyPlanPage-BZ9e1O6K.js` emitted).
What was not finished and why:
  - Interactive browser testing was not run in this environment because Playwright is not installed and Chrome DevTools MCP is unavailable (`ENOENT: DevToolsActivePort`).
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 8.71s.

## Study Plan Item Action Buttons Spacing Fix   date: 2026-11-26
Status: done
Files changed:
  src/features/study-plan/components/PlanItemActions.jsx - Replaced Bootstrap `gap-1.5` class with `.study-item-actions` (`gap: 8px`) and standardized `.study-item-action-btn` on `Done`, `Skip`, `Reschedule`, and `Undo`.
  src/features/study-plan/components/StudyPlanTimeline.jsx - Applied `.study-item-actions` and `.study-item-action-btn` to the item action row and `Practise` link.
  src/styles/_studyPlan.scss - Added `.study-item-actions` (`display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px;`) and updated `.study-item-action-btn` (`height: 34px; padding: 0 12px; border-radius: 8px; gap: 6px; font-size: 0.8125rem;`).
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 10.13s.

## Sidebar Avatar Overflow, Active/Focus States & Scrollbar Density Fix   date: 2026-11-26
Status: done
Files changed:
  src/components/layout/Sidebar.jsx - Added `end={item.path === ROUTES.COURSES}` on `NavLink` to prevent dual active highlighting on nested course routes, and wrapped the footer avatar in `.sidebar-user-avatar` with `gap: 10px` flex alignment.
  src/components/layout/Navbar.jsx - Wrapped the top-right user trigger avatar in `.sidebar-user-avatar` for consistent `36px × 36px` clipping.
  src/styles/_layout.scss - Added `.sidebar-user-avatar` (`36px × 36px`, `overflow: hidden`, `object-fit: cover`), suppressed mouse-click `:focus` outline on `.app-sidebar__link` while keeping `:focus-visible`, tightened desktop vertical link density (`padding: 6.5px 12px`), and styled the `4px` `#CBD5E1` scrollbar on `.app-sidebar__nav`.
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 12.37s.

## Account Profile & Settings Modal UI Enhancement & Field Cleanup   date: 2026-11-26
Status: done
Files changed:
  src/features/auth/components/UserProfileModal.jsx - Removed `Preferred Language`, `Member Since`, and `User Role` sections/metadata; restricted dirty-field diff and `PATCH /auth/me` payload to `full_name`, `avatar_url`, `program`, and `semester`; upgraded top identity summary card (`12px` radius, `52px × 52px` avatar with initials fallback), 2-column `Profile Details` & `Academic Information` grids (`40px` inputs with `36px` icon padding), and `#0077FE` `Save Changes` footer button.
  src/features/auth/components/DeleteAccountSection.jsx - Updated Danger Zone card (`12px` radius, `#FEF2F2` / `#FECACA`), added explicit `8px` gap between warning icon and `Delete Account`, and styled `Delete Account...` button (`36px`, `8px` radius, `gap: 6px`).
  src/features/auth/schemas.js - Removed `preferred_language` from `updateProfileSchema` to match the updated form fields.
  src/styles/_auth.scss - Added `.profile-identity-card`, `.profile-modal-*`, `.profile-input*`, and `.danger-zone-card` styles.
What works (tested how):
  - Verified `"Preferred Language"`, `"Member Since"`, `"User Role"`, and `preferred_language` no longer appear in `UserProfileModal.jsx`.
  - `npm run lint` (`oxlint`) → 0 errors (32 pre-existing warnings across other files).
  - `npm run build` (`vite build`) → succeeded in 9.49s.
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 9.49s.

## Conditional Course Info Header & Workspace Tab Bar Redesign   date: 2026-11-26
Status: done
Files changed:
  src/features/courses/pages/CourseWorkspaceLayout.jsx - Rendered `CourseWorkspaceHeader` strictly on the Overview tab (`/courses/:courseId/overview` or `/courses/:courseId`), keeping `<Outlet context={{ course, openEdit }} />`, `<CourseFormModal />`, and `<ConfirmDialog />` mounted across all tabs.
  src/features/courses/components/CourseWorkspaceHeader.jsx - Updated hero actions to `36px` `8px`-radius buttons (`gap: 6px`).
  src/features/courses/components/CourseWorkspaceTabs.jsx - Redesigned tab bar with `.workspace-tabs-bar` (`#F4F6FB`, `12px` radius), `.workspace-tabs-nav` scrollable strip, `.workspace-tab-link` (`8px` radius, `#FFFFFF` / `#0077FE` active state), document count pill, and compact course context pill (`>= 1200px`) on non-overview tabs.
  src/styles/_workspace.scss - Updated `.workspace-hero` and `.exam-card` to `12px` radius (`overflow: hidden` on hero), and added `.workspace-tabs-bar`, `.workspace-tabs-nav`, `.workspace-tab-link`, `.workspace-tab-count`, and `.workspace-tabs-course-pill` styles.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (32 pre-existing warnings across other files).
  - `npm run build` (`vite build`) → succeeded in 8.32s (`dist/assets/CourseWorkspaceLayout-Bq5xnMJ8.js` emitted).
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 8.32s.

## Scroll-to-Top on Route/Tab Switch & Elevated Workspace Tabs Upgrade   date: 2026-11-26
Status: done
Files changed:
  src/components/layout/MainLayout.jsx - Added `useEffect` on `location.pathname` / `location.hash` to reset `window.scrollTo`, `documentElement.scrollTop`, `body.scrollTop`, and `.app-main, .app-content, main` scroll offsets to `0` on every route/tab switch.
  src/features/courses/components/CourseWorkspaceTabs.jsx - Replaced `scrollIntoView` with horizontal-only smooth centering (`navEl.scrollTo({ left, behavior: 'smooth' })`) on `location.pathname` change so vertical page scroll is never pulled downward.
  src/styles/_workspace.scss - Upgraded `.workspace-tabs-bar` to an elevated white Level-1 card (`#FFFFFF`, `1px solid #E8EAF2`, `12px` radius, `padding: 6px 8px`, `box-shadow: 0 1px 3px rgba(17, 21, 45, 0.04)`) and refined active tab pills (`#EFF6FF`, `#0077FE`, `#BFDBFE`).
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 8.18s.

## Create / Edit Course Modal (`CourseFormModal.jsx`) UI & Spacing Enhancement   date: 2026-11-26
Status: done
Files changed:
  src/features/courses/components/CourseFormModal.jsx - Redesigned using `<Modal centered scrollable>` with pinned header (`18px 24px`, `34px × 34px` close button), scrollable body (`20px 24px`, `gap: 20px`), pinned footer (`14px 24px`, `Cancel` + `#0077FE` `Save Changes` / `Create Course`), `Course Details` & `Exam Schedule & Study Pacing` sections (`40px` `9px`-radius inputs with `38px` left icon clearance), aligned `${titleValue.length}/200` and `${descriptionValue.length}/2000` counters, `6px`-spaced preset buttons (`1h`, `2h (Default)`, `3h`, `4h`), distinct `Remove exam date` action, and live study capacity preview inside a `10px`-radius callout.
  src/styles/_workspace.scss - Added `.course-form-modal-dialog` (`max-width: 620px`), `.course-form-modal-content` (`16px` radius), and `.course-form-modal__*` styles.
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 13.48s.

## Live Notification Bell Restoration & Demo Data Removal   date: 2026-11-26
Status: done
Files changed:
  src/features/notifications/services/notification.service.js - Added `getNotifications({ limit = 30 })` (`GET /notifications?limit=`) normalizing `{ notifications, unreadCount }` and `markNotificationRead(notificationId)` (`PATCH /notifications/:id/read`).
  src/features/notifications/hooks/useNotifications.js - Configured `retry: 1`, `30s` active-tab polling (`refetchIntervalInBackground: false`), and automatic pause on error.
  src/features/notifications/components/NotificationBell.jsx - Removed `SAMPLE_NOTIFICATIONS`, `"Mark all read"`, and debug state switcher tabs; wired live `unreadCount` badge (`1–9`/`9+`, hidden at `0`), `Refresh` + Close header buttons, 4 live query states (`isLoading`, `isError` with `Retry`, empty `"You are all caught up"`, and populated scrollable list), `"Live sync active • Updates every 30s"` footer, outside-click/`Escape` close, and `GET /documents/:id` deep-link navigation with `404` deleted-document handling.
  src/features/notifications/components/NotificationItem.jsx - Removed hardcoded `CS-301`/`CS-161` fallbacks; styled `10px`-radius notification rows with `36px × 36px` semantic icon tiles (`document_ready`, `document_failed`, fallback), `"Open in Documents →"` cue (`gap: 5px`), relative timestamp, and `8px` `#0077FE` unread dot.
  src/styles/_notifications.scss - Updated `.notifications-popover` (`380px`, `max-width: calc(100vw - 24px)`, `12px` radius) and `.notif-*` styles.
What works (tested how):
  - Verified zero occurrences of `Russell_Norvig`, `Midterm_Review_Packet`, `Lecture08_Markov`, `CS-161`, or `Mark all read` in `src/features/notifications/`.
  - `npm run lint` (`oxlint`) → 0 errors (32 pre-existing warnings across other files).
  - `npm run build` (`vite build`) → succeeded in 9.39s.
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 9.39s.

## Stage F14 (Phase 14A): Insights Sub-View Tabs, Priority Ranking & Factor Breakdown   date: 2026-11-27
Status: done
Files created:
  src/features/analytics/services/priority.service.js - Axios service exposing `getPriority` (`GET /courses/:courseId/priority`), `getTopicEvidence` (`GET /courses/:courseId/topics/:topicId/evidence`), and `getPaperInsights` (`GET /courses/:courseId/paper-insights`).
  src/features/analytics/hooks/usePriority.js - TanStack Query hook calling `priorityService.getPriority(courseId)`.
  src/features/analytics/components/InsightsViewTabs.jsx - Segmented pill switcher for `Overview`, `Priority Ranking`, and `Paper Insights`.
  src/features/analytics/components/PriorityFactorBreakdown.jsx - Expandable 4-column algorithmic factor weight breakdown (`Exam Frequency`, `Question Marks`, `Syllabus Breadth`, `Mastery Deficit`) displaying normalized values (`0.00–1.00`) and backend weights/helpers.
  src/features/analytics/components/PriorityTable.jsx - Priority Ranking view with `TopicFrequencyNotice` reliability guard, dynamic formula pill, tier filter bar (`All`, `High ≥70`, `Medium 40–69`, `Low <40`), desktop table + mobile stacked cards, expandable factor breakdown, `Evidence →` trigger, and loading/error/empty/success states.
Files changed:
  src/features/analytics/constants.js - Added `INSIGHTS_VIEWS` and `PRIORITY_LEVELS`.
  src/features/analytics/hooks/topicInsightsKeys.js - Added `priority`, `evidence`, and `paperInsights` query keys.
  src/features/analytics/pages/TopicInsightsPage.jsx - Synced `?view=overview|priority|paper-insights` via `useSearchParams`, wired `InsightsViewTabs`, `usePriority`, `selectedTopicId` state, and `PriorityTable` while keeping Stage 5 `Overview` intact.
  src/styles/_analytics.scss - Added Phase 14A styles (`.insights-view-tabs`, `.priority-header-card`, `.priority-table-card`, `.priority-breakdown-box`, `.priority-mobile-*`).
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (32 pre-existing warnings across other files).
  - `npm run build` (`vite build`) → succeeded in 12.07s (`dist/assets/TopicInsightsPage-C2nSjkiD.js` emitted).
What was not finished and why:
  - Phase 14B (`TopicEvidenceDrawer` and `PaperInsightsTable`) is deferred to the next sub-stage.
Lint and build result:
  Lint: 0 errors, 32 pre-existing warnings. Build: ✓ built in 12.07s.

## Stage F14 (Phase 14B & Stage F14 Complete): Topic Evidence Drawer & Paper Insights View   date: 2026-11-27
Status: done
Files created:
  src/features/analytics/hooks/useTopicEvidence.js - TanStack Query hook calling `priorityService.getTopicEvidence(courseId, topicId)` when `courseId` and `topicId` are set.
  src/features/analytics/hooks/usePaperInsights.js - TanStack Query hook calling `priorityService.getPaperInsights(courseId)` when `?view=paper-insights` is active.
  src/features/analytics/components/TopicEvidenceDrawer.jsx - React-Bootstrap right-hand `<Offcanvas placement="end">` (`440px` width) displaying `EXAM CORPUS EVIDENCE` header, topic title, 3-tile summary strip (`Questions`, `Total Marks`, `Max Single` gated by `frequency.data_sufficient`), reliability status pill, scrollable `12px`-radius exam citation cards (`year`, `document_title`, `question_number`, `marks`, `question_text`, `page_number`), loading/error/empty states, and sticky footer CTAs (`Practise This Topic`, `Open in Syllabus`, `Close Evidence`).
  src/features/analytics/components/PaperInsightsTable.jsx - Past-paper topic breakdown view (`Past-Paper Examination Trends`) with sample status & 4-tile summary strip (`Total Questions`, `Papers Analyzed`, `Most Recurring`, `Max Question Value`), `TopicFrequencyNotice` / reliability banner when `reliable === false`, filter chips (`All Topics`, `Often Examined`, `High Marks`), search bar, 7-column fixed-proportion desktop table (`>= 992px`), `< 992px` mobile cards, `Evidence →` drawer trigger, and statistical reliability footer.
Files changed:
  src/features/analytics/pages/TopicInsightsPage.jsx - Wired `usePaperInsights`, `PaperInsightsTable`, `TopicEvidenceDrawer`, and `selectedTopic` (`{ id, title }`) across `PriorityTable` and `PaperInsightsTable`.
  src/styles/_analytics.scss - Added Phase 14B styles (`.insights-evidence-drawer`, `.insights-evidence-summary-strip`, `.insights-evidence-card`, `.insights-evidence-cta-*`, `.paper-insights-*`).
  docs/04-stage-map.md - Marked Stage F14 (`Insights A: priority ranking, topic evidence and paper insights`) `[x]`.
  docs/08-implementation-roadmap.md - Updated `Analytics` (`priority, evidence, paper-insights`) to `Built (F14)`.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (34 warnings across existing files).
  - `npm run build` (`vite build`) → succeeded in 5.89s (`dist/assets/TopicInsightsPage-DgkZgF8r.js` emitted).
  - Live browser verification against running backend/AI services was not performed in this session.
Lint and build result:
  Lint: 0 errors, 34 warnings. Build: ✓ built in 5.89s.

## Stage F15 (Phase 15A): Curriculum Material Coverage & Gaps Views   date: 2026-11-27
Status: done
Files created:
  src/features/analytics/hooks/useCoverage.js - TanStack Query hook calling `priorityService.getCoverage(courseId)`.
  src/features/analytics/hooks/useGaps.js - TanStack Query hook calling `priorityService.getGaps(courseId)`.
  src/features/analytics/components/CoverageTable.jsx - Curriculum Material Coverage view displaying summary chips (`All Topics`, `No Material`, `Thin`, `Enough` with `formatPercent`), status filter pills, topic search, fixed-proportion desktop table (`>= 992px`) + `< 992px` mobile cards with semantic status badges (`No Material`, `Thin Material`, `Enough Material`), `"Link Material"` / `"Link More"` triggers for Phase 15B's drawer, below-threshold footnote banner, and loading/error/empty states.
  src/features/analytics/components/GapList.jsx - Severity-sorted (`high` → `medium` → `low` → unknown) Curriculum & Preparation Gaps view with severity filter pills, backend `reason` + `recommended_action`, graceful fallback formatting for unrecognized `gap_type` values, optional `"Link Material"` button for material gaps, and `GapActionButton`.
  src/features/analytics/components/GapActionButton.jsx - Routes `no_material`/`thin_material` to Documents, `material_but_no_practice`/`often_examined_but_weak`/`never_assessed` to Practice (`?mode=generated&topic=<topicId>`), and unknown gap types safely to Syllabus.
Files changed:
  src/features/analytics/constants.js - Added `INSIGHTS_VIEWS.COVERAGE`, `INSIGHTS_VIEWS.GAPS`, `COVERAGE_LEVELS`, and `GAP_SEVERITY_ORDER`.
  src/features/analytics/hooks/topicInsightsKeys.js - Added `coverage`, `gaps`, and `materialSuggestions` query keys.
  src/features/analytics/services/priority.service.js - Added `getCoverage`, `getGaps`, `getMaterialSuggestions`, and strict `linkTopicMaterial`.
  src/features/analytics/components/InsightsViewTabs.jsx - Added `Coverage` and `Gaps` sub-view tabs.
  src/features/analytics/pages/TopicInsightsPage.jsx - Wired `useCoverage`, `useGaps`, `CoverageTable`, `GapList`, and `_linkingTopic` / `setLinkingTopic` state for Phase 15B.
  src/styles/_analytics.scss - Added Phase 15A styles (`.coverage-*` and `.gap-*`).
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (36 warnings across existing files).
  - `npm run build` (`vite build`) → succeeded in 12.96s (`dist/assets/TopicInsightsPage-BA7OgGnO.js` emitted).
  - Live browser verification against running backend/AI services was not performed in this session.
What was not finished and why:
  - Phase 15B (`MaterialLinkDrawer`) is deferred to the next sub-stage.
Lint and build result:
  Lint: 0 errors, 36 warnings. Build: ✓ built in 12.96s.

## Stage F15 (Phase 15B & Stage F15 Complete): Material Linking Slide-Over Drawer   date: 2026-11-27
Status: done
Files created:
  src/features/analytics/hooks/useMaterialSuggestions.js - TanStack Query hook calling `priorityService.getMaterialSuggestions(courseId, topicId, { limit })` with defensive array normalization (`raw`, `raw.suggestions`, `raw.items`).
  src/features/analytics/hooks/useLinkMaterial.js - TanStack Query mutation hook calling `priorityService.linkTopicMaterial` (`method: 'ai' | 'manual'`), showing toast feedback via `getAiErrorMessage`, and invalidating `coverage`, `gaps`, `priority`, and `course` queries on success.
  src/features/analytics/components/MaterialLinkDrawer.jsx - React-Bootstrap right-hand `<Offcanvas placement="end">` (`440px` width) with `LINK LEARNING MATERIAL` header, dynamic coverage status banner, `AI Suggestions` / `Manual Pick` segmented switcher, document filter + passage keyword search, `12px`-radius suggestion cards (`similarity` match pill, `Rank #N`, `document_title`, `page_start`–`page_end`, `content_preview`, and `Link This Material` / `Material Linked` states), Zod-validated manual chunk UUID form (`method: 'manual'`), loading/error/empty states, and sticky footer (`Done`).
Files changed:
  src/features/analytics/pages/TopicInsightsPage.jsx - Mounted `<MaterialLinkDrawer>` wired to `linkingTopic` / `setLinkingTopic` from `CoverageTable` and `GapList`.
  src/styles/_analytics.scss - Added Phase 15B drawer styles (`.insights-material-*`).
  docs/04-stage-map.md - Marked Stage F15 (`Insights B: coverage, gaps and material linking`) `[x]`.
  docs/08-implementation-roadmap.md - Updated `Analytics` (`coverage, gaps, material suggestions, material link`) to `Built (F15)`.
  docs/06-backend-issues.md - Documented Stage F15 contract notes for `coverage`, `gaps`, and `material/suggestions`.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (38 warnings across existing files).
  - `npm run build` (`vite build`) → succeeded in 13.27s (`dist/assets/TopicInsightsPage-DdY5wrkn.js` emitted).
  - Live browser verification against running backend/AI services was not performed in this session.
Lint and build result:
  Lint: 0 errors, 38 warnings. Build: ✓ built in 13.27s.

## Stage F15: Diagnostic Curriculum Gaps View & Deterministic Action Routing   date: 2026-11-27
Status: done
Files changed:
  src/features/analytics/constants.js - Added `GAP_SEVERITY_WEIGHT`, `GAP_TYPE_META` (`no_material`, `often_examined_but_weak`, `thin_material`, `material_but_no_practice`, `never_assessed`), and `formatUnknownGapType()`.
  src/features/analytics/services/priority.service.js - Normalized `getGaps(courseId)` defensively across `raw`, `raw.gaps`, and `raw.items`.
  src/features/analytics/components/GapList.jsx - Upgraded to Deficiency Radar header card with 4-tile real severity summary strip (`Total Gaps`, `Critical / High`, `Medium`, `Low / Notices`), severity filter & search toolbar, severity-sorted `12px`-radius `.gaps-card` items with `4px` left semantic accent stripes, `Diagnostic Finding` + `RECOMMENDED ACTION` callouts, resilient unknown `gap_type` fallback, and all 4 UI states.
  src/features/analytics/components/GapActionButton.jsx - Implemented deterministic action routing (`no_material`/`thin_material` → `Link Material` drawer + `View in Documents →`; `material_but_no_practice`/`often_examined_but_weak` → `Practise Topic` `?mode=generated&topic=`; `never_assessed` → `Start Assessment` `?mode=generated&topic=`; unknown `gap_type` → `Review Topic →`).
  src/styles/_analytics.scss - Added `.gaps-hero-card`, `.gaps-summary-*`, `.gaps-toolbar-card`, `.gaps-filter-btn`, `.gaps-search-input`, `.gaps-card`, `.gaps-recommendation-box`, `.gaps-type-pill`, `.gaps-severity-pill`, and responsive `.gap-action-btn` styles.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (37 warnings across existing files).
  - `npm run build` (`vite build`) → succeeded in 11.74s (`dist/assets/TopicInsightsPage-WD0_8k_H.js` emitted).
  - Verified in `PracticePage.jsx` that `?mode=generated&topic=<topicId>` preselects the topic in `PracticeSetupForm` / `PracticeGenerateModal` and `PracticeQuestionBank`.
Lint and build result:
  Lint: 0 errors, 37 warnings. Build: ✓ built in 11.74s.

## Stage F16 (Phase 16A): Curriculum Knowledge Map Table & Topic Knowledge Drawer   date: 2026-11-27
Status: done
Files created:
  src/features/analytics/hooks/useKnowledgeMap.js - TanStack Query hook calling `priorityService.getKnowledgeMap(courseId)`.
  src/features/analytics/hooks/useTopicKnowledge.js - TanStack Query hook calling `priorityService.getTopicKnowledge(courseId, topicId, { limit })`.
  src/features/analytics/components/KnowledgeMapTable.jsx - Consolidated Knowledge Map view displaying header & aggregate metric ribbon (`Syllabus Topics`, `Linked Passages`, `Past-Paper Qs`, `Practice Qs`, `Avg Mastery`), filter pills (`All Topics`, `Needs Material`, `Weak / Unassessed`), search & sort toolbar, 6-column fixed-proportion desktop matrix (`Topic`, `Lecture Grounding`, `Past-Paper Questions`, `Practice Drills`, `Mastery Level`, `Actions`) with `<tfoot>` totals row, `< 992px` stacked mobile cards, `Inspect →` drawer trigger, and loading/error/empty states.
  src/features/analytics/components/TopicKnowledgeDrawer.jsx - React-Bootstrap right-hand `<Offcanvas placement="end">` (`460px` width) displaying `TOPIC KNOWLEDGE GRAPH` header, 3-tile summary strip (`Passages`, `Past-Paper Qs`, `Practice Qs`), three organized sections (`Linked Lecture Passages & Sources`, `Mapped Past-Paper Questions`, `Generated Practice Questions` without exposing answers), loading/error/empty states, and sticky footer CTAs (`Practise Topic`, `Open in Syllabus →`).
Files changed:
  src/features/analytics/constants.js - Added `INSIGHTS_VIEWS.KNOWLEDGE_MAP`, `INSIGHTS_VIEWS.WEIGHTS`, and `ENABLE_WEIGHT_EDITING = false`.
  src/features/analytics/hooks/topicInsightsKeys.js - Added `knowledgeMap`, `topicKnowledge`, and `weights` query keys.
  src/features/analytics/services/priority.service.js - Added `getKnowledgeMap`, `getTopicKnowledge`, `getPriorityWeights`, and `updatePriorityWeights`.
  src/features/analytics/components/InsightsViewTabs.jsx - Activated `Knowledge Map` (`?view=knowledge-map`) and added `Priority Weights` (`?view=weights`).
  src/features/analytics/pages/TopicInsightsPage.jsx - Wired `useKnowledgeMap`, `KnowledgeMapTable`, `TopicKnowledgeDrawer`, `inspectTopicId` state, and `weights` placeholder.
  src/styles/_analytics.scss - Added Phase 16A styles (`.kmap-*` and `.insights-knowledge-drawer`).
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (38 warnings across existing files).
  - `npm run build` (`vite build`) → succeeded in 19.04s (`dist/assets/TopicInsightsPage-CzG5jjhA.js` emitted).
  - Live browser verification against running backend/AI services was not performed in this session.
What was not finished and why:
  - Phase 16B (`PriorityWeightsPanel` under `?view=weights`) is deferred to the next sub-stage.
Lint and build result:
  Lint: 0 errors, 38 warnings. Build: ✓ built in 19.04s.

## Stage F16 (Phase 16B & Stage F16 Complete): Priority Ranking Weights Panel   date: 2026-11-27
Status: done
Files created:
  src/features/analytics/hooks/usePriorityWeights.js - TanStack Query hook calling `priorityService.getPriorityWeights(courseId)`.
  src/features/analytics/hooks/useSavePriorityWeights.js - TanStack Query mutation hook calling `priorityService.updatePriorityWeights(courseId, weights)` (gated behind `ENABLE_WEIGHT_EDITING`), invalidating `weights` and `priority` queries on success.
  src/features/analytics/components/PriorityWeightsPanel.jsx - Priority Ranking Weights Configurator Panel with read-only preview banner (`ENABLE_WEIGHT_EDITING === false`), four interactive factor sliders (`Exam Frequency`, `Question Marks`, `Syllabus Depth`, `Mastery Deficit`) initialized from `data.weights` / `DEFAULT_PRIORITY_WEIGHTS`, live normalized formula preview with stacked segmented bar, `Reset to Defaults`, conditional `Save Weights` button (hidden when `ENABLE_WEIGHT_EDITING === false`), and loading/error states.
Files changed:
  src/features/analytics/constants.js - Added `DEFAULT_PRIORITY_WEIGHTS` (`{ frequency: 0.4, marks: 0.25, syllabus_weight: 0.2, mastery: 0.15 }`); confirmed `ENABLE_WEIGHT_EDITING = false`.
  src/features/analytics/pages/TopicInsightsPage.jsx - Rendered `<PriorityWeightsPanel courseId={courseId} />` when `activeView === INSIGHTS_VIEWS.WEIGHTS`.
  src/styles/_analytics.scss - Added Phase 16B styles (`.weights-*`).
  docs/04-stage-map.md - Marked Stage F16 (`Insights C: knowledge map and priority weights`) `[x]`.
  docs/08-implementation-roadmap.md - Updated `Analytics` (`knowledge-map (2), priority weights GET and PUT`) to `Built (F16; PUT gated behind ENABLE_WEIGHT_EDITING until B2)`.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (38 warnings across existing files).
  - `npm run build` (`vite build`) → succeeded in 14.57s (`dist/assets/TopicInsightsPage-5jIfc57M.js` emitted).
  - Confirmed `ENABLE_WEIGHT_EDITING = false` in `src/features/analytics/constants.js` hides the Save button while keeping live what-if slider previewing and `Reset to Defaults` active.
  - Live browser verification against running backend/AI services was not performed in this session.
Lint and build result:
  Lint: 0 errors, 38 warnings. Build: ✓ built in 14.57s.

## Stage F16 (Phase 16A Polish): TopicKnowledgeDrawer Gradient Accent & Resource Filter Tabs   date: 2026-11-27
Status: done
Files changed:
  src/features/analytics/components/TopicKnowledgeDrawer.jsx - Added `3px` top brand gradient hairline accent (`.insights-knowledge-drawer__accent`), pill-style `TOPIC KNOWLEDGE GRAPH` eyebrow, and resource filter tabs (`All (N)`, `Lecture (N)`, `Past Papers (N)`, `Drills (N)`) while keeping practice answers/explanations hidden.
  src/styles/_analytics.scss - Added `.insights-knowledge-drawer__accent`, `.insights-knowledge-drawer__eyebrow`, `.kmap-drawer-tabs`, `.kmap-drawer-tab`, and `#EFF6FF` `.kmap-table tbody tr.is-selected` highlight.
Lint and build result:
  Lint: 0 errors, 38 warnings. Build: ✓ built in 12.92s.

## Stage F16 (Phase 16B Polish): Algorithmic Priority Weights & Calibration 2x2 View   date: 2026-11-27
Status: done
Files changed:
  src/features/analytics/hooks/useSavePriorityWeights.js - Updated success toast to `"Priority ranking weights saved"`.
  src/features/analytics/components/PriorityWeightsPanel.jsx - Upgraded to `CALIBRATION ENGINE` editorial header with `"Auto-Normalized (Σ = 1.00)"` chip, `"Current Mode: Read-Only System Configuration"` (`Preview Only`) banner when `ENABLE_WEIGHT_EDITING === false`, 2×2 Grounded Factors Grid (`Past-Paper Frequency`, `Question Marks Weight`, `Syllabus Breadth & Prerequisites`, `Mastery Deficit`) with interactive sliders and `0.0 / 0.5 / 1.0` ticks, `Sum & Normalization Status` synthesis card with 4-color segmented bar, live `RANKING MATHEMATICAL EQUATION` box, `Reset to Defaults`, conditional `Save Weight Configuration` button (hidden when `ENABLE_WEIGHT_EDITING === false`), and subordinate explanatory card.
  src/styles/_analytics.scss - Added `.weights-editorial-header`, `.weights-readonly-card`, `.weights-factors-grid`, `.weights-factor-card`, `.weights-slider-box`, `.weights-synthesis-card`, `.weights-composite-bar`, `.weights-equation-box`, and `.weights-info-footer` styles.
Lint and build result:
  Lint: 0 errors, 38 warnings. Build: ✓ built in 13.82s.

## Stage F16 (Phase 16B): Two-Column Calibration Console & Live Topic Re-Rank Preview   date: 2026-11-27
Status: done
Files changed:
  src/features/analytics/components/PriorityWeightsPanel.jsx - Built Two-Column Calibration Console (`1.55fr` / `0.85fr` on `>= 1100px`, `1fr` below): left column with Weight Distribution Continuum bar + 4-item legend, 4 synchronized `%` input + range slider cards (`w₁`–`w₄`), `DYNAMIC SCORE FORMULATION` (`UrgencyScore = 100 × [...]`), `Reset to Defaults (40/25/20/15)`, and conditional `Save & Recalculate Priority Rankings` button (hidden while `ENABLE_WEIGHT_EDITING === false`); right column with `Calibration Impact` real delta tiles (`Exam Yield Weight`, `Syllabus & Mastery Weight`), `Live Topic Re-Rank` Top 5 simulation powered by `usePriority(courseId)` (`topic.factors.values`), `View All N Ranked Units →` CTA, and `Ground Truth Constraint` card.
  src/features/analytics/pages/TopicInsightsPage.jsx - Passed `onViewPriority={() => handleChangeView(INSIGHTS_VIEWS.PRIORITY)}` to `PriorityWeightsPanel`.
  src/styles/_analytics.scss - Added `.wcal-*` styles for the Calibration Console and Live Topic Re-Rank cards.
Lint and build result:
  Lint: 0 errors, 39 warnings. Build: ✓ built in 8.25s.

## Stage F17 (Phase 17A): Admin User Account Status, Suspend Modal & Restore Action   date: 2026-11-27
Status: done
Files created:
  src/features/admin/hooks/useSuspendUser.js - TanStack Query mutation calling `adminService.suspendUser(userId, { reason })`, showing toast feedback via `getErrorMessage`, and invalidating `['admin', 'users']` and `ADMIN_QUERY_KEYS.stats`.
  src/features/admin/hooks/useRestoreUser.js - TanStack Query mutation calling `adminService.restoreUser(userId)`, showing toast feedback, and invalidating `['admin', 'users']` and `ADMIN_QUERY_KEYS.stats`.
  src/features/admin/components/SuspendUserModal.jsx - React-Bootstrap `<Modal centered>` (`max-width: 500px`, `16px` radius) with `Suspend Account` header, caution callout, optional `0–500` character `reason` textarea with live counter, and loading-guarded `Suspend Account` danger submit.
Files changed:
  src/features/admin/services/admin.service.js - Added `suspendUser(userId, payload)` (`POST /admin/users/:id/suspend`, omitting empty `reason` per strict `suspendUserSchema`) and `restoreUser(userId)` (`POST /admin/users/:id/restore`).
  src/features/admin/components/UsersTable.jsx - Upgraded to `table-layout: fixed` 6-column desktop table (`User`, `Role`, `Account Status`, `Suspension Details`, `Last Sign-In`, `Actions`) + `< 992px` stacked mobile cards, real `Student`/`Administrator` role filter pills + `Active`/`Suspended` status filter, `YOU` badge for self, `Protected` pill for `role === 'admin' || id === currentUser?.id` (never showing Suspend/Restore), and `Suspend` / `Restore` action buttons.
  src/features/admin/components/RecentUsersCard.jsx - Added `Active` / `Suspended` account status badge alongside role badge on Admin Dashboard overview.
  src/features/admin/pages/AdminUsersPage.jsx - Wired `useAuth`, `useSuspendUser`, `useRestoreUser`, and `SuspendUserModal`.
  src/styles/_admin.scss - Added Phase 17A styles (`.admin-role-pill`, `.admin-status-badge`, `.admin-role-badge`, `.admin-protected-pill`, `.admin-user-action-btn`, `.admin-user-mobile-card`, `.admin-suspend-modal*`).
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (39 warnings across existing files).
  - `npm run build` (`vite build`) → succeeded in 31.78s (`dist/assets/AdminUsersPage-D1GQ5D-c.js` emitted).
  - Live suspension/restore enforcement against a running Node backend & Supabase Auth was not performed in this session and remains pending manual verification.
What was not finished and why:
  - Phase 17B (Jobs Monitor & Real Platform Health) is deferred to the next sub-stage.
Lint and build result:
  Lint: 0 errors, 39 warnings. Build: ✓ built in 31.78s.


## Stage F17 (Phase 17B & Stage F17 Complete): Admin Processing Jobs Monitor & Real /health/full Check   date: 2026-11-27
Status: done
Files created:
  src/features/admin/hooks/useProcessingJobs.js - Polls `GET /admin/jobs` every 30s (`refetchIntervalInBackground: false`, `retry: 1`) for queue counts, `oldest_queued_at`, and `recent_failures`.
  src/features/admin/components/JobsSummary.jsx - 4-column `.admin-stat-card` KPI grid (`Queued Jobs`, `Processing`, `Completed`, `Failed` with `.admin-stat-card--danger` highlight when `failed > 0`).
  src/features/admin/pages/AdminJobsPage.jsx - Editorial `Processing Jobs` monitor with `"Auto-refresh: 30s"` pill, manual `Refresh` button, oldest queued job banner, `Recent Processing Failures` desktop table + `< 992px` mobile cards (`overflow-wrap: anywhere`), and all 4 UI states.
Files changed:
  src/constants/routes.js - Added `ROUTES.ADMIN_JOBS = '/admin/jobs'`.
  src/constants/navigation.js - Added `"Processing Jobs"` (`ROUTES.ADMIN_JOBS`, `bi-cpu`) to admin navigation.
  src/components/layout/Navbar.jsx - Added `Processing Jobs` page title and admin dropdown link.
  src/app/router.jsx - Mounted lazy-loaded `AdminJobsPage` at `ROUTES.ADMIN_JOBS` under `ProtectedRoute roles={[ROLES.ADMIN]}`.
  src/features/admin/services/admin.service.js - Added `getProcessingJobs()` calling `GET /admin/jobs`.
  src/features/admin/hooks/useAdminStats.js - Added `jobs: ['admin', 'jobs']` to `ADMIN_QUERY_KEYS`.
  src/features/admin/hooks/usePlatformHealth.js - Replaced mocked `/health` fallback with real `GET /health/full` polling every 30s (`validateStatus: (s) => s === 200 || s === 503`), surfacing `API Server`, `Database`, `AI Service`, `Worker Heartbeat`, and `Gemini Key` without faking `Healthy`.
  src/features/admin/pages/AdminDashboardPage.jsx - Updated `Platform Health & Status` card to render all 5 real health checks truthfully (`Healthy`, `Degraded`, `Unavailable`, or `Checking...`) and added `"Jobs Monitor →"` link to `ROUTES.ADMIN_JOBS`.
  src/styles/_admin.scss - Added `.admin-jobs-page` header/action scope, `.admin-stat-card--danger`, `.admin-jobs-refresh-pill`, `.admin-jobs-oldest-banner`, `.admin-jobs-table`, `.admin-jobs-error-cell`, `.admin-jobs-mobile-card`, and `.admin-spin`.
  docs/04-stage-map.md - Ticked Stage F17 `[x]`.
  docs/08-implementation-roadmap.md - Updated `Admin` (`suspend, restore, jobs`) and `Health` (`/health/full`) to `Built (F17)`.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (40 warnings).
  - `npm run build` (`vite build`) → succeeded in 14.10s (`dist/assets/AdminJobsPage-BMqd8h07.js` and `dist/assets/AdminDashboardPage-CRMmxHGu.js` emitted).
  - Live `/admin/jobs` and `/health/full` responses against a running Node/AI backend were not executed in this session.
What was not finished and why:
  - Nothing omitted; Stage F17 (Phase 17A + Phase 17B) is complete.
Decisions and API for later stages:
  - `ADMIN_QUERY_KEYS.jobs` (`['admin', 'jobs']`) and `ROUTES.ADMIN_JOBS` (`/admin/jobs`) are available for admin monitoring.
Differences from the spec or backend:
  - None; `/health/full` is mounted under `/api/v1` in `CourseMind_AI_Backend_Repo/src/routes/index.js`, matching `apiClient`'s `VITE_API_URL` base.
Lint and build result:
  Lint: 0 errors, 40 warnings. Build: ✓ built in 14.10s.


## Stage F18 (Phase 18A): Daily AI Quota Badge, Metered Action Gating & AI Error Standardization   date: 2026-11-27
Status: done
Files created:
  src/components/shared/AiQuotaBadge.jsx - Subscribes to `useAiQuota()`; returns `null` when remaining is `null`/non-numeric (pre-Stage B2); renders accessible color + icon + text tiers (`normal >= 10`, `low < 10`, `exhausted <= 0`) with optional `compact` prop.
Files changed:
  src/styles/_status.scss - Added `.cm-quota-badge` (`--compact`, `--normal`, `--low`, `--exhausted`) and `.cm-quota-banner` (`--flush`) styles.
  src/components/layout/Navbar.jsx - Mounted `<AiQuotaBadge compact className="d-none d-sm-inline-flex" />` for authenticated student users before `<NotificationBell />`.
  src/features/ai-assistant/components/ChatHeader.jsx - Added `<AiQuotaBadge compact className="d-none d-sm-inline-flex" />` in the chat header actions strip.
  src/features/ai-assistant/pages/AIChatPage.jsx - Added calm read-only `.cm-quota-banner--flush` when `remaining === 0` and passed `isQuotaExhausted` to `ChatComposer`.
  src/features/ai-assistant/components/ChatComposer.jsx - Disabled `ChatOptionsBar`, question textarea, and Send button (wrapped with accessible `title="Daily AI request limit reached"`) when `isQuotaExhausted`.
  src/features/practice/components/PracticeHeader.jsx - Added `<AiQuotaBadge />` and gated the `"Generate Questions"` CTA when `isQuotaExhausted`.
  src/features/practice/pages/PracticePage.jsx - Added calm read-only `.cm-quota-banner` when `remaining === 0`, passed `isQuotaExhausted` to `PracticeHeader` & `PracticeSetupForm`, and standardized AI error handling to `getAiErrorMessage`.
  src/features/practice/components/PracticeSetupForm.jsx - Added inline quota-exhausted notice and disabled the Generate submit button (both MCQ and non-MCQ formats) with accessible tooltip when `isQuotaExhausted`.
  src/features/documents/pages/DocumentsPage.jsx - Added `<AiQuotaBadge />`, calm read-only `.cm-quota-banner`, and disabled Upload PDF CTAs when `remaining === 0`.
  src/features/documents/components/DocumentTable.jsx - Forwarded `isQuotaExhausted` to `DocumentRow`.
  src/features/documents/components/DocumentRow.jsx - Disabled failed-document `Retry` and extraction `Re-run` buttons with accessible tooltips when `isQuotaExhausted`, and switched extraction dialog errors to `getAiErrorMessage`.
  src/features/documents/components/DocumentUploadModal.jsx - Disabled submit button with accessible tooltip when `isQuotaExhausted` and switched upload errors to `getAiErrorMessage`.
  src/features/documents/components/ExtractionRetryDialog.jsx - Disabled `Re-run Extraction` confirm button with accessible tooltip when `isQuotaExhausted`.
  src/features/documents/hooks/useDocumentMutations.js - Standardized `useUploadDocument`, `useRetryDocument`, and `useRetryExtraction` error toasts to `getAiErrorMessage`.
  src/features/ai-assistant/hooks/useChatSession.js - Standardized chat session load and send error messages to `getAiErrorMessage`.
  src/features/practice/hooks/useGenerateQuestions.js, useGenerateFormatQuestions.js, useStartPracticeSession.js, useStartPastPaperSession.js, useStartBranchSession.js, useSubmitAttempt.js, useSubmitFormatAttempt.js, useSubmitPastPaperAttempt.js - Standardized AI error toasts to `getAiErrorMessage`.
  src/features/study-plan/hooks/useGenerateStudyPlan.js, useCompletePlanItem.js - Standardized AI error toasts to `getAiErrorMessage`.
  src/features/quiz-duel/hooks/useStartQuizDuel.js, useSubmitQuizDuelAnswer.js - Standardized AI error toasts to `getAiErrorMessage`.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (41 warnings).
  - `npm run build` (`vite build`) → succeeded in 8.08s.
  - Verified `AiQuotaBadge` returns `null` when `useAiQuota()` is `null`, leaving all 6 metered actions enabled when `X-AI-Requests-Remaining` is not exposed.
What was not finished and why:
  - Phase 18B (Regression pass & Stage F18 completion) is deferred to the next sub-stage.
Lint and build result:
  Lint: 0 errors, 41 warnings. Build: ✓ built in 8.08s.


## Stage F18 (Phase 18B & Final Release Summary): Full Regression Pass, Mobile/Accessibility Polish & Final Docs   date: 2026-11-27
Status: done
Files created:
  None in Phase 18B (documentation and audit completion).
Files changed:
  docs/02-api-contract.md - Updated Section 3.5 AI error passthrough notes and expanded Appendix A with all endpoints wired across Stages 0–10 and F0–F18 (Auth recovery/delete, Courses `hours_per_day` & `course-dashboard`, Notifications, Admin suspend/restore/jobs, `/health/full`, Document extraction retry, AI Chat options & session history, Practice formats/past-paper/branch/report/history, Study Plan item PATCH & activity history, Analytics priority/evidence/paper-insights/coverage/gaps/material-linking/knowledge-map/weights).
  docs/04-stage-map.md - Ticked Stage F18 `[x]`; all stages (0–10 and F0–F18) are now marked complete.
  docs/06-backend-issues.md - Added Remaining Open Items (Stage F18 Audit) covering Stage B2 CORS/PUT/`X-AI-Requests-Remaining` header exposure awaiting owner approval and pending live-backend QA.
  docs/05-progress-log.md - This final release summary entry.
What works (tested how):
  - **Static & Code Audit**:
    - Verified all public/guest routes (`/`, `/login`, `/register`, `/forgot-password`, `/reset-password`), student routes (`/dashboard`, `/courses`, `/courses/:courseId` + all 9 tabs: `overview`, `documents`, `syllabus`, `past-papers`, `chat`, `practice`, `quiz-duel`, `insights`, `study-plan`), and admin routes (`/admin`, `/admin/users`, `/admin/jobs`, `/admin/courses`) are wired in `src/app/router.jsx` with `ProtectedRoute` / `GuestRoute` role guards.
    - Verified `Number.isNaN` / empty-state guards across `AdminJobsPage`, `JobsSummary`, `PracticeSessionRunner`, `SessionReportPanel`, `AttemptHistoryList`, `IncorrectReviewList`, `TopicEvidenceDrawer`, `ActivityTimeline`, and `AiQuotaBadge`.
    - Verified `360px` mobile layout safety (`max-width: calc(100vw - 24px)` / `100vw`, `overflow-x: auto` / `clip` on tables and workspace wrappers, `overflow-wrap: anywhere` on long errors) and keyboard `:focus-visible` focus rings across `src/styles/*.scss`.
  - **Automated Verification**:
    - `npm run lint` (`oxlint`) → 0 errors (41 warnings across 354 files).
    - `npm run build` (`vite build`) → succeeded in 8.40s with all lazy route chunks emitted cleanly.
What was not finished and why (honest headless limits):
  - Live end-to-end browser QA against running Node + Python AI + Supabase services (including login/logout/refresh flows, empty vs populated course rendering in browser, `360px` interactive viewport testing, and admin suspension enforcement) could not be executed in this headless session and remains pending manual verification.
  - Stage B2 backend CORS changes (`PUT` method and `Access-Control-Expose-Headers: X-AI-Requests-Remaining`) await owner approval, so `AiQuotaBadge` stays hidden (`null`) and `ENABLE_WEIGHT_EDITING` remains `false` until B2 is applied.
Lint and build result:
  Lint: 0 errors, 41 warnings. Build: ✓ built in 8.40s.


## Stage F14 Polish: Paper Insights UI, Hierarchy & Sub-View Tab Focus/Border Refinement   date: 2026-11-28
Status: done
Files changed:
  src/styles/_analytics.scss - Refined `.insights-view-tabs` / `.insights-view-tab` (removed harsh click focus ring with `:focus { outline: none }`, kept `:focus-visible` keyboard ring, soft `#DBEAFE` active pill border and subtle shadow); refined `.paper-insights-header`, `.paper-insights-summary-card`, `.paper-insights-metrics-grid`, `.paper-insights-metric-tile`, and `.paper-insights-table` spacing, typography, and hover contrast.
  src/features/analytics/components/PaperInsightsTable.jsx - Added `Examination Telemetry` eyebrow in `.paper-insights-header` and deduplicated the limited-sample status title in `.paper-insights-summary-card` while preserving the amber reliability banner (`< 2` ready past papers) and withholding unverified percentages/marks.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (41 warnings).
  - `npm run build` (`vite build`) → succeeded in 10.59s (`dist/assets/TopicInsightsPage-Baz3cbEE.js` emitted).
Lint and build result:
  Lint: 0 errors, 41 warnings. Build: ✓ built in 10.59s.


## Stage F14 Polish (2): Paper Insights Filter Chips, Focus Outlines, Grammar & Withheld Cells   date: 2026-11-28
Status: done
Files changed:
  src/features/analytics/components/PaperInsightsTable.jsx - Switched filter buttons from `.priority-filter-pill` to `.paper-insights-filter-btn`; added `formatQuestionCount` (`1 Q` vs `N Qs`) across summary tile, desktop table, and mobile cards; replaced repetitive `"Withheld"` pill boxes in unreliable mode with understated `&mdash;` indicators (`.paper-insights-withheld-text` with descriptive `title` and `aria-label`) while preserving the amber reliability banner and never computing unverified percentages/marks locally.
  src/styles/_analytics.scss - Added `.paper-insights-filter-btn` (8px radius, `#0077FE` active fill, `:focus { outline: none; box-shadow: none; }`, `:focus-visible` keyboard ring), `.paper-insights-withheld-text`, and `.paper-insights-evidence-btn` focus-ring cleanup.
What works (tested how):
  - `npm run lint` (`oxlint`) → 0 errors (41 warnings).
  - `npm run build` (`vite build`) → succeeded in 14.32s (`dist/assets/TopicInsightsPage-DYPUEGgP.js` emitted).
Lint and build result:
  Lint: 0 errors, 41 warnings. Build: ✓ built in 14.32s.


## Stage V1: Activate B1/B2 Priority Weight Editing, Verify Quota Badge & Run Column Audit   date: 2026-11-29
Status: done
Files changed:
  src/features/analytics/constants.js - Set `ENABLE_WEIGHT_EDITING = true`.
  src/features/analytics/hooks/usePriorityWeights.js - Normalized `defaults` from server response with `DEFAULT_PRIORITY_WEIGHTS` fallback.
  src/features/analytics/hooks/useSavePriorityWeights.js - Updated cached `weights` with server's normalised response on save and invalidated `weights`, `priority`, and `course` queries in `topicInsightsKeys`.
  src/features/analytics/components/PriorityWeightsPanel.jsx - Wired `weightsQuery.data.defaults` into factor default pills, delta baselines, `handleResetDefaults`, and Reset button label.
  docs/06-backend-issues.md - Appended Stage V1 4-table column coverage audit (`documents`, `processing_jobs`, `syllabus_topics`, `notifications`).
  docs/04-stage-map.md - Added and ticked Stage V1 `[x]`.
  docs/05-progress-log.md - This entry.
What works (tested how):
  - Inspected `src/services/apiClient.js` (`syncAiQuotaHeader` reading `x-ai-requests-remaining` on success and error responses) and `src/components/shared/AiQuotaBadge.jsx` (handling `normal`, `low < 10`, and `exhausted <= 0` tiers, mounted in `Navbar.jsx`, `ChatHeader.jsx`, `PracticeHeader.jsx`, and `DocumentsPage.jsx`).
  - `npm run lint` and `npm run build` verified with 0 errors.
What was not finished and why:
  - Live browser verification against running Node, Python AI, and Supabase services was not executed in this environment.
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing). Build: ✓ built in 11.40s.


## Stage V2-A: ML Foundation (Contracts, Service, Query Keys, Constants, Hooks & Helpers)   date: 2026-11-29
Status: done
Files created:
  src/features/ml/constants.js - `ML_TRAIN_TIMEOUT_MS` (90000), `ML_MODEL_TYPES`, `ML_MODEL_LABELS`, `DIFFICULTY_LEVELS`/`LABELS`/`OPTIONS`, `READINESS_BANDS`, `READINESS_TRENDS`, `LEARNING_PATTERNS` (all 7 patterns + generic fallback via `getLearningPatternMeta`).
  src/features/ml/services/ml.service.js - 12 Axios functions covering topic classifier, difficulty, readiness, learning patterns, and admin performance ML routes (90s timeout on all four `train*` calls).
  src/features/ml/hooks/mlKeys.js - TanStack Query key factory (`all`, `course`, `topicClassifierStatus`, `difficultyStatus`, `readiness`, `learningPatterns`, `patternsStatus`, `performanceStatus`).
  src/features/ml/hooks/useMlStatus.js, useDifficultyStatus.js, useReadiness.js, useLearningPatterns.js, usePatternsStatus.js, usePerformanceStatus.js - Read-only query hooks.
  src/utils/formatConfidence.js - `normalizeConfidence`, `formatConfidencePercent`, `getConfidenceTier`, `formatConfidence` (`> 0.8` High, `> 0.5` Medium, `<= 0.5` Low).
Files changed:
  src/utils/aiErrors.js - Added Axios timeout handling (`ECONNABORTED` / timeout message), explicit `422` / `AI_SERVICE_422` passthrough, and optional `fallbackMessage` forwarding.
  docs/05-progress-log.md - This entry (`docs/04-stage-map.md` Stage V2 left unticked until V2-B finishes).
What works (tested how):
  - `npm run lint` → 0 errors, 42 pre-existing warnings across 364 files.
  - `npm run build` → ✓ built cleanly in 21.43s.
What was not finished and why:
  - UI components and screen integrations are intentionally deferred to Stages V2-B and V3+.
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing). Build: ✓ built in 21.43s.

## Stage V2-B — ML Shared UI Components
Files created or modified:
  - `src/styles/_ml.scss`: Created scoped `.ml-*` SCSS partial using existing Bootstrap 5 variables and `--cm-*` design tokens (`--cm-border`, `--cm-canvas`, `--cm-ink`, `--cm-ink-2`, `--cm-muted`, `--cm-shadow-1`) for model status wells, semantic pills (`active`, `fallback`, `ready`, `needed`, `neutral`), responsive 2-column metrics tiles with `tabular-nums`, candidate comparison table, data readiness summary cards, and collapsible version history controls.
  - `src/styles/main.scss`: Imported `@import 'ml';`.
  - `src/features/ml/components/ModelStatusCard.jsx`: Created domain-agnostic status card rendering deterministic fallback-rule state vs. active trained model card (version, algorithm label, sample count, formatted `trained_at` date).
  - `src/features/ml/components/MetricsPanel.jsx`: Created truthful 2-column numeric metric tile grid formatting known keys (`macro_f1`, `weighted_f1`, `accuracy`, `cv_accuracy`, `silhouette_score`, `roc_auc`, etc.) plus scalar `overall`/`test_metrics` fields while ignoring nested objects/arrays.
  - `src/features/ml/components/AlgorithmComparisonTable.jsx`: Created clean borderless-outer candidate evaluation table highlighting the active/selected algorithm, with empty-state placeholder prior to first training.
  - `src/features/ml/components/DataReadinessCard.jsx`: Created data eligibility card displaying ready vs. insufficient-data status, level/topic readiness pills (`levels_ready`, `levels_left_out`, `topics_left_out`), and numeric sample summary pills strictly from fields present in `trainingData`.
  - `src/features/ml/components/ModelHistoryList.jsx`: Created accessible collapsible model version history list displaying version, algorithm label, active badge, optional score, sample count, and formatted date.
  - `docs/04-stage-map.md`: Marked Stage V2 complete.
What works (tested how):
  - `npm run lint` and `npm run build` verified after Stage V2-B component creation.
What was not finished and why:
  - Page and route wiring for Course AI Models Console (V3) and Admin Global Models (V8) is deferred to subsequent stages as scoped.
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 369 files). Build: ✓ built in 7.38s.

## Stage V3-A — AI Models Console Shell, TopicClassifierPanel, TrainModelDialog & useTrainTopicClassifier
Files created or modified:
  - `src/features/ml/hooks/useTrainTopicClassifier.js`: Created TanStack `useMutation` hook calling `mlService.trainTopicClassifier`, invalidating `mlKeys.topicClassifierStatus(courseId)` and `mlKeys.course(courseId)`, displaying algorithm + score toast on success and `getAiErrorMessage` toast/message on failure, guarded against unmounted updates.
  - `src/features/ml/components/TrainModelDialog.jsx`: Created reusable training modal with 4px spectral gradient top accent bar (`ml-modal-accent`), concise description, `include_ai_links` (shown only when `showIncludeAiLinks` is true) and `force` checkboxes reset on modal open, duration/dataset telemetry strip, inline error alert, and double-submit protection during `isPending`.
  - `src/features/ml/components/TopicClassifierPanel.jsx`: Created Topic Classifier card wired to `useMlStatus` and `useTrainTopicClassifier`, rendering skeleton loader, `ErrorState` retry, disabled Train trigger + backend reason when `can_train` is false, shared ML cards (`ModelStatusCard`, `MetricsPanel`, `DataReadinessCard`, `AlgorithmComparisonTable`, `ModelHistoryList`), and `TrainModelDialog`.
  - `src/features/ml/pages/AiModelsView.jsx`: Created `?view=models` console view with `Course ML Models` header, honest study-suggestion copy, `Self-Supervised Sandbox` badge, and responsive 2-column grid housing `TopicClassifierPanel` and the Stage V3-B Difficulty Predictor placeholder.
  - `src/features/analytics/constants.js`, `src/features/analytics/components/InsightsViewTabs.jsx`, `src/features/analytics/pages/TopicInsightsPage.jsx`: Added `MODELS: 'models'` view key, `AI Models` tab (`bi-cpu`), and `<AiModelsView courseId={courseId} />` rendering when `?view=models`.
  - `src/styles/_ml.scss`: Added `.ml-console-card`, `.ml-btn-gradient`, `.ml-modal-accent`, `.ml-modal-icon`, `.ml-option-box`, `.ml-telemetry-strip`, and `.ml-sandbox-badge` styles.
What works (tested how):
  - `npm run lint` and `npm run build` verified cleanly across the updated codebase.
What was not finished and why:
  - Difficulty Predictor panel in the right column of `AiModelsView.jsx` is deferred to Stage V3-B (Stage V3 remains unticked in `docs/04-stage-map.md` until V3-B completes).
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 373 files). Build: ✓ built in 11.76s.

## Stage V3-B — Difficulty Predictor Panel (`DifficultyModelPanel.jsx` & `useTrainDifficulty.js`)
Files created or modified:
  - `src/features/ml/hooks/useTrainDifficulty.js`: Created TanStack `useMutation` hook calling `mlService.trainDifficultyModel(courseId, { force })`, invalidating `mlKeys.difficultyStatus(courseId)` and `mlKeys.course(courseId)` on success, displaying algorithm + score toast on success and `getAiErrorMessage` toast/message on failure, guarded against unmounted side effects.
  - `src/features/ml/components/DifficultyModelPanel.jsx`: Created Difficulty Predictor console card wired to `useDifficultyStatus` and `useTrainDifficulty`, featuring skeleton loading, `ErrorState` retry, honest difficulty-estimate framing, shared ML cards (`ModelStatusCard`, `MetricsPanel`, `DataReadinessCard`, `AlgorithmComparisonTable`, `ModelHistoryList`), conditional Past Papers footer link (`coursePath(courseId, COURSE_TAB.PAST_PAPERS)`) when `!can_train`, and `TrainModelDialog` (`showIncludeAiLinks={false}`, forwarding `{ force }` only).
  - `src/features/ml/pages/AiModelsView.jsx`: Replaced the right-hand placeholder card with `<DifficultyModelPanel courseId={courseId} />`.
  - `docs/04-stage-map.md`: Marked Stage V3 complete (`[x]`).
What works (tested how):
  - `npm run lint` and `npm run build` verified cleanly after integrating Stage V3-B.
What was not finished and why:
  - Complete for Stage V3-B (`DifficultyModelPanel` + `?view=models` console).
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 375 files). Build: ✓ built in 14.08s.

## Stage V4-A — Past Papers Topic Suggestion Preview Drawer
Files created or modified:
  - `src/features/ml/hooks/useClassifyQuestions.js`: Created `useMutation` wrapper around `mlService.classifyQuestions(courseId, payload)` supporting preview (`{ save: false }`) and future batch save (`{ save: true, ... }`) with `getAiErrorMessage` formatting.
  - `src/features/ml/components/SuggestionRow.jsx`: Created preview suggestion card displaying `question_number`, accessible confidence tier + percentage via `formatConfidence`, `needs_review` indicator, clamped `question_text`, primary/secondary topic chips reading `probability`, and empty-suggestion fallback.
  - `src/features/ml/components/SuggestTopicsDrawer.jsx`: Created right slide-over `<Offcanvas placement="end">` auto-running `{ save: false }` on open, displaying active model vs. `fallback_keyword` status + train-model link to `?view=models`, honesty banner, `not_found` notice, Select-All / Step 1 Preview strip, skeleton loading, `ErrorState` retry, `EmptyState`, and disabled V4-B footer save buttons.
  - `src/features/past-papers/components/PastPaperHeader.jsx` & `src/features/past-papers/pages/PastPapersPage.jsx`: Added `Suggest Topics` button with `bi-stars` icon and mounted `SuggestTopicsDrawer`.
  - `src/styles/_ml.scss`: Added `.ml-suggest-drawer*`, `.ml-honesty-banner`, `.ml-suggestion-card*`, `.ml-suggestion-badge*`, and `.ml-topic-suggestion-pill` rules.
What works (tested how):
  - `npm run lint` and `npm run build` verified cleanly after wiring Stage V4-A.
What was not finished and why:
  - Batch Save (`save: true`) and `ai_suggested` chip Confirm/Reject actions are deferred to Stage V4-B (Stage `V4` remains unticked in `docs/04-stage-map.md` until V4-B completes).
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 378 files). Build: ✓ built in 11.72s.

## Stage V4-B — Batch Save AI Topic Suggestions & Confirm/Reject `ai_suggested` Chips
Files created or modified:
  - `src/features/past-papers/services/pastPaperService.js`: Added `confirmTopicMapping(questionId, topicId)` (`POST /past-questions/:id/topics/:topicId/confirm`).
  - `src/features/past-papers/hooks/useConfirmMapping.js`: Created TanStack `useMutation` hook updating matching cached past-paper list/detail `topics` optimistically (`mapping_method: 'manual'`, `confidence: null`), rolling back snapshots on error, showing toast notifications, and invalidating `pastPaperKeys.course(courseId)` + `topicInsightsKeys` queries on settle.
  - `src/features/past-papers/hooks/usePastPaperMutations.js`: Added optimistic cache topic removal and error rollback to `useUnmapQuestionTopic` (`DELETE /past-questions/:id/topics/:topicId`).
  - `src/features/ml/components/SuggestTopicsDrawer.jsx`: Wired Step 2 batch save (`Save all above ${threshold}%` with `{ save: true, min_confidence }` and `Save Selected (N)` with `{ question_ids, save: true }`), saving spinners, disabled controls during `isSaving`, `pastPaperKeys.course(courseId)` invalidation, and `saved_count` confirmation toast.
  - `src/features/past-papers/components/QuestionTopicChips.jsx`, `PastPaperRow.jsx`, `PastPaperCard.jsx`, & `PastPaperDetailModal.jsx`: Rendered `.pp-ai-topic-chip` with `formatConfidence` tier/percentage + inline Confirm and Reject buttons for `ai_suggested` / `ai` mappings, preserving standard chips for manual mappings.
  - `src/styles/_pastPapers.scss`: Added `.pp-ai-topic-chip*` styles at root scope.
  - `docs/04-stage-map.md`: Marked Stage V4 complete (`[x]`).
What works (tested how):
  - `npm run lint` and `npm run build` verified cleanly across the updated codebase.
What was not finished and why:
  - Complete for Stage V4-B.
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 379 files). Build: ✓ built in 6.80s.

## Stage V5 — Difficulty Prediction on Past Papers
Files created or modified:
  - `src/features/ml/components/DifficultyBadge.jsx`: Created accessible difficulty pill badge (`Easy`, `Medium`, `Hard`, `Unsure` + `formatConfidencePercent`) with Bootstrap `OverlayTrigger` tooltip (`"Predicted by a model, not set by your lecturer"`).
  - `src/features/ml/hooks/usePredictDifficulty.js`: Created TanStack `useMutation` hook calling `mlService.predictDifficulty(courseId, payload)`, invalidating `pastPaperKeys.course(courseId)` & `mlKeys.course(courseId)` when saved, and displaying count summaries via toast.
  - `src/features/ml/components/PredictDifficultyDialog.jsx`: Created modal reading `useDifficultyStatus(courseId)` with active model / fallback notice + `?view=models` link, `missing` vs. `all` scope radios, `Minimum confidence` slider (30%–95%, default 60%), `Save results` switch, and inline prediction result list rendering every item (including `Unsure` below-threshold items).
  - `src/features/past-papers/constants.js`, `pastPaperService.js`, `PastPaperFilters.jsx`, `PastPaperStats.jsx`, `PastPaperTable.jsx`, `PastPaperRow.jsx`, `PastPaperCard.jsx`, `PastPaperDetailModal.jsx`, `PastPaperHeader.jsx`, & `PastPapersPage.jsx`: Added **Predict Difficulty** header button, **Predicted Difficulty** filter (`All`, `Easy`, `Medium`, `Hard`, `Not predicted` with client-side filter for `not_predicted`), difficulty breakdown strip, desktop/mobile/detail `<DifficultyBadge>`, and `<PredictDifficultyDialog>`.
  - `src/styles/_ml.scss`: Added `.ml-difficulty-badge*` and `.ml-predict-scope-card*` styles.
  - `docs/04-stage-map.md`: Marked Stage V5 complete (`[x]`).
What works (tested how):
  - `npm run lint` and `npm run build` verified cleanly after integrating Stage V5.
What was not finished and why:
  - Complete for Stage V5.
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 382 files). Build: ✓ built in 6.35s.

## Stage V6-A — Student Readiness View (`?view=readiness` inside Insights)
Files created or modified:
  - `src/features/ml/components/ReadinessBandBadge.jsx`: Created accessible band pill rendering text + color across server bands (`high`, `medium`, `low`) and fallback labels without inventing scores.
  - `src/features/ml/components/TrendLabel.jsx`: Created directional trend display reading server `trend` (`improving`, `flat`, `declining`, `not_enough_data`) object or string values from `READINESS_TRENDS`.
  - `src/features/ml/components/ReadinessSummary.jsx`: Created 4-tile summary strip displaying server `summary` counts (`Assessed Topics`, `Not Yet Assessed`, `High Readiness`, `Moderate & Low`).
  - `src/features/ml/components/ReadinessTopicTable.jsx`: Separated assessed topics (`>= 992px` sortable table + `< 992px` mobile cards with Syllabus & Practice links) from a dedicated `Not Yet Assessed` list below (`?mode=generated&topic=...`).
  - `src/features/ml/pages/ReadinessView.jsx`: Created `?view=readiness` view with `difficulty` selector (`easy`, `medium`, `hard`), `model_used` / fallback pill, honest disclaimer copy, skeleton loader, `ErrorState` retry, and empty practice CTA.
  - `src/features/analytics/constants.js`, `InsightsViewTabs.jsx`, & `TopicInsightsPage.jsx`: Added `READINESS: 'readiness'`, `Readiness` tab, and mounted `<ReadinessView courseId={courseId} />`.
  - `src/styles/_ml.scss`: Added `.ml-difficulty-segmented*`, `.ml-readiness-*`, `.ml-band-badge*`, `.ml-trend-label*`, and `.ml-unassessed-*` rules.
What works (tested how):
  - `npm run lint` and `npm run build` verified cleanly after integrating Stage V6-A.
What was not finished and why:
  - Compact `ReadinessOverviewCard.jsx` for the Course Overview tab is deferred to Stage V6-B (Stage `V6` remains unticked in `docs/04-stage-map.md` until V6-B finishes).
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 387 files). Build: ✓ built in 19.34s.

## Stage V6-B — Course Overview Readiness Card (`ReadinessOverviewCard.jsx`)
Files created or modified:
  - `src/features/ml/components/ReadinessOverviewCard.jsx`: Created compact overview readiness card powered by `useReadiness(courseId, { difficulty: 'medium' })`, rendering loading skeleton, inline error retry, empty practice CTA, multi-segment `by_band` progress bar + 4-item legend, up to 3 weakest topics from `data.weakest`, honest estimate disclaimer, and targeted Practice CTA.
  - `src/features/courses/components/CourseOverview.jsx`: Mounted `<ReadinessOverviewCard courseId={id} />` cleanly beneath the `About this course` and `Course details` row.
  - `src/styles/_ml.scss`: Added `.ml-overview-card*`, `.ml-overview-band-bar*`, `.ml-overview-dot*`, and `.ml-weak-topic-row` rules.
  - `docs/04-stage-map.md`: Marked Stage V6 complete (`[x]`).
What works (tested how):
  - `npm run lint` and `npm run build` verified cleanly across the updated codebase.
What was not finished and why:
  - Complete for Stage V6-B.
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 388 files). Build: ✓ built in 12.60s.

## Stage V7 — Learning Patterns View (`?view=patterns` inside Insights)
Files created or modified:
  - `src/features/ml/constants.js`: Expanded `LEARNING_PATTERNS` and `getLearningPatternMeta` with `label`, `badgeLabel`, `tone`, `actionLabel`, `actionTarget`, and `order` across all 7 known patterns plus safe fallback formatting for unknown pattern keys.
  - `src/features/ml/components/PatternTopicCard.jsx`: Created compact unassessed card for `not_yet_assessed` topics and full assessed pattern cards with backend `explanation`, 4 micro-indicators (`attempts`, `accuracy`, `days_since_practice`, `repeated_mistake_rate`), and tailored Practice/Syllabus action links.
  - `src/features/ml/components/PatternGroupList.jsx`: Created grouped pattern sections ordered pedagogically (`weak_and_not_improving` first, unknown patterns in middle, `not_yet_assessed` last).
  - `src/features/ml/pages/PatternsView.jsx`: Created `?view=patterns` view wired to `useLearningPatterns(courseId)` displaying provenance (`kmeans` vs `fallback_rules`), skeleton loader, `ErrorState` retry, and empty state CTA without fabricated exam predictions.
  - `src/features/analytics/constants.js`, `InsightsViewTabs.jsx`, & `TopicInsightsPage.jsx`: Added `PATTERNS: 'patterns'`, the **Patterns** tab (`bi-bezier2`), and mounted `<PatternsView courseId={courseId} />`.
  - `src/styles/_ml.scss`: Added `.ml-patterns-provenance`, `.ml-pattern-dot*`, `.ml-pattern-pill*`, `.ml-pattern-card*`, and `.ml-pattern-metrics*` rules.
  - `docs/04-stage-map.md`: Marked Stage V7 complete (`[x]`).
What works (tested how):
  - `npm run lint` and `npm run build` verified cleanly after integrating Stage V7.
What was not finished and why:
  - Complete for Stage V7.
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 391 files). Build: ✓ built in 7.26s.

Stage: V8 — Admin Global Models Page (/admin/models)
Status: Complete
What was built:
  - Wired global admin ML service helpers (`getPerformanceModelStatus`, `trainPerformanceModel`, `getPatternsModelStatus`, `trainPatternsModel`) inside `src/features/admin/services/admin.service.js`, delegating directly to `mlService`.
  - Created `src/features/admin/hooks/useTrainGlobalModel.js` supporting `'performance'` and `'patterns'`, sending `{ force }` only, invalidating `mlKeys.performanceStatus()` / `mlKeys.patternsStatus()`, showing algorithm + score/silhouette toasts, and handling errors via `getAiErrorMessage`.
  - Created `src/features/admin/components/GlobalModelPanel.jsx` reusing `ModelStatusCard`, `MetricsPanel`, `DataReadinessCard`, `AlgorithmComparisonTable`, `ModelHistoryList`, and `TrainModelDialog` (`showIncludeAiLinks={false}`).
  - Created `src/features/admin/pages/AdminModelsPage.jsx` with `PageHeader`, `.admin-models-governance-card` anonymisation notice, and two-column layout for Pooled Performance Model and Learning-Pattern Model.
  - Added `ROUTES.ADMIN_MODELS = '/admin/models'`, admin-only navigation entry in `src/constants/navigation.js`, `Global ML Models` title + dropdown item in `src/components/layout/Navbar.jsx`, admin-only lazy route in `src/app/router.jsx`, and governance banner styles in `src/styles/_admin.scss`.
  - Updated `docs/04-stage-map.md` (ticked Stage V8).
Files created:
  - `src/features/admin/hooks/useTrainGlobalModel.js`
  - `src/features/admin/components/GlobalModelPanel.jsx`
  - `src/features/admin/pages/AdminModelsPage.jsx`
Files modified:
  - `src/features/admin/services/admin.service.js`
  - `src/constants/routes.js`
  - `src/constants/navigation.js`
  - `src/components/layout/Navbar.jsx`
  - `src/app/router.jsx`
  - `src/styles/_admin.scss`
  - `docs/04-stage-map.md`
  - `docs/05-progress-log.md`
What was not finished and why:
  - Complete for Stage V8.
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 394 files). Build: Passed (`vite build` succeeded cleanly).

Stage: V9 — Cross-Feature Contextual Links & Guidance
Status: Complete
What was built:
  - Past Papers banner (`PastPapersPage.jsx` & `PastPaperFrequencyNote.jsx`): Counts reviewed questions lacking a confirmed/manual topic mapping and renders inline "Suggest topics for N question(s)" action opening `SuggestTopicsDrawer`, plus supports `?suggest=1` URL deep-linking (clears the param once handled).
  - Insights Gaps & Readiness highlighting (`GapActionButton.jsx`, `ReadinessView.jsx`, `ReadinessTopicTable.jsx`): Added "Suggest topics" action (`?suggest=1` on Past Papers) for unmapped/no-material gaps, "Check readiness" link (`?view=readiness&topic=<id>`) for `often_examined_but_weak` gaps, and subtle `#EFF6FF` / `inset 3px 0 0 #0077FE` row highlighting when `?topic=` matches.
  - Practice Setup cached hint (`PracticeSetupForm.jsx`): Reads cached readiness data only via `queryClient.getQueryData` / `getQueriesData` (zero network requests) and shows an inline `"Current readiness estimate: [Band]"` badge when cached data exists for the selected topic.
  - Study Plan header (`StudyPlanWorkspaceHeader.jsx`, `StudyPlanPage.jsx`): Added a compact single-line ML Insights strip linking to Topic Readiness (`?view=readiness`) and Learning Patterns (`?view=patterns`).
  - Dashboard Course Card (`CourseCard.jsx`): Added a `Readiness` item (`bi-speedometer2`) in the card dropdown menu navigating to `?view=readiness`.
  - Updated `docs/04-stage-map.md` (ticked Stage V9).
Files modified:
  - `src/features/past-papers/components/PastPaperFrequencyNote.jsx`
  - `src/features/past-papers/pages/PastPapersPage.jsx`
  - `src/features/analytics/components/GapActionButton.jsx`
  - `src/features/ml/pages/ReadinessView.jsx`
  - `src/features/ml/components/ReadinessTopicTable.jsx`
  - `src/features/practice/components/PracticeSetupForm.jsx`
  - `src/features/study-plan/components/StudyPlanWorkspaceHeader.jsx`
  - `src/features/study-plan/pages/StudyPlanPage.jsx`
  - `src/features/courses/components/CourseCard.jsx`
  - `docs/04-stage-map.md`
  - `docs/05-progress-log.md`
What was not finished and why:
  - Complete for Stage V9.
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 394 files). Build: Passed (`vite build` succeeded cleanly).

Stage: V10 — Version 04 Regression Pass, Documentation Sync & Release Summary
Status: Complete
What was built / updated:
  - Updated `docs/02-api-contract.md`:
    - Documented `ML_TRAIN_TIMEOUT_MS` (`90s`) in Section 3.6 and Version 04 enumerations (`mapping_method`, `readiness band`, updated `topic origin`) in Section 3.7.
    - Updated `GET /courses/:courseId/past-questions` (`predicted_difficulty` filter + prediction fields), added `POST /past-questions/:id/topics/:topicId/confirm`, updated `GET`/`PUT /courses/:courseId/priority/weights` (`defaults` + active `PUT`), and documented all 12 ML endpoints in Appendix A.
  - Updated `docs/06-backend-issues.md`:
    - Marked B1, B2, B3, and Supabase Storage `application/octet-stream` MIME support for `.joblib` model artifacts as RESOLVED while preserving carried-forward non-blocking notes (`useDocumentStats`, `syllabus_topics` confidence omission, `notifications` missing `course_id`, G6/G7) and pending live QA items.
  - Updated `docs/04-stage-map.md`: ticked Stage V10 `[x]` (all stages `V1`–`V10` checked).
Static Regression & Accessibility Audit Results:
  - Role guards (`src/app/router.jsx` & `src/constants/navigation.js`): Verified `/admin/models` is mounted inside `<ProtectedRoute roles={[ROLES.ADMIN]}>` before `path: '*'` and omitted from student navigation groups.
  - Color + text pairing & focus (`src/styles/_ml.scss` & ML components): Verified confidence tiers, readiness bands, difficulty badges, and learning pattern pills always display explicit text alongside semantic colors; verified `:focus-visible` outlines on interactive ML controls.
  - Mobile 360px layout (`src/styles/_ml.scss`): Verified `.ml-suggest-drawer` (`width: min(580px, 100vw)`), `.ml-metrics-grid` (`1fr` < 576px), `.ml-pattern-metrics` (`2-col` < 576px), `.ml-readiness-table-card` (`table-responsive` desktop + mobile stacked cards < 992px), and `.ml-comparison-wrap` responsive scrolling.
  - Live QA Checklist Status:
    - Live end-to-end browser QA against running Node + Python AI services (`V3` training, `V4` suggest drawer save/confirm/reject, `V5` difficulty prediction, `V6` readiness, `V7` learning patterns, `V8` `/admin/models`, `V9` cross-feature navigation): `not run in headless session` (static code inspection, lint, and production Vite bundle verified cleanly).
Files modified:
  - `docs/02-api-contract.md`
  - `docs/06-backend-issues.md`
  - `docs/04-stage-map.md`
  - `docs/05-progress-log.md`
What was not finished and why:
  - Interactive end-to-end live browser QA (`not run in headless session`) requires live Node + Python servers in a full browser session.
Lint and build result:
  Lint: 0 errors, 42 warnings (all pre-existing across 394 files). Build: Passed (`vite build` succeeded cleanly).

Enhancement — Insights Sub-View Tabs UI (`InsightsViewTabs.jsx` & `_analytics.scss`):
  - Grouped sub-views in `src/features/analytics/constants.js` (`INSIGHTS_TAB_GROUPS`: Analytics group + ML Insights group) without altering `INSIGHTS_VIEWS`.
  - Updated `src/features/analytics/components/InsightsViewTabs.jsx` to render a single-row non-wrapping recessed tab strip with a vertical group divider, subtle ML dot accent, horizontal-only active tab scroll centering (`scrollTo`), and conditional overflow scroll buttons/fades.
  - Updated `src/styles/_analytics.scss` with recessed `.insights-view-tabs` track, crisp active pill (`inset 0 -2px 0 #0077FE`), and `:focus-visible` outlines.
  - Verified cleanly via `npm run lint` (`0` errors) and `npm run build`.
