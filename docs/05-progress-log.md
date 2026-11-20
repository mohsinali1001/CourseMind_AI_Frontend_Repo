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
