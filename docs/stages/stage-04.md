> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.
> **Status: DONE (2026-11-20) — lint 0 errors, build ✓ 723 modules**

# Stage 4. Past-paper questions and topic mapping

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Let students record questions from past exams and link them to syllabus topics, because topic frequency (Stage 5) is calculated from reviewed, mapped questions. |
| **Depends on** | Stages 2 and 3 |
| **Endpoints** | GET /courses/:courseId/past-questions<br/>POST /courses/:courseId/past-questions<br/>PATCH /past-questions/:id<br/>DELETE /past-questions/:id<br/>POST /past-questions/:id/topics<br/>DELETE /past-questions/:id/topics/:topicId |

## Question list & filters

- GET `/courses/:courseId/past-questions` with server-side pagination (`page`, `limit` up to 50), `search` (keyword in `question_text`), `review_status` (`pending`, `reviewed`, `rejected`), `paper_year`, and `document_id`.
- Desktop table view (>= 992px) and mobile stacked card view (< 992px).
- Columns: Q#, Question Text & Prompt citation, Type badge, Marks, Year, Review status badge, Mapped topics chips with manage action, and Actions.
- Clear Filters action with active filter counter badge.
- Page counter: "Showing X–Y of Z questions".

## Create and edit form

- `document_id` (required on create): Choose from course documents of type `past_paper` (via `useReadyDocuments(courseId, 'past_paper', { status: 'any' })`). In edit mode, `document_id` is read-only because the backend does not allow mutating it.
- `question_text`: required, 1 to 5000 characters with live character counter.
- `question_number`: optional, up to 40 characters.
- `question_type`: `short`, `long`, `mcq`, `numerical`, `unknown` (default `unknown`).
- `marks`: 0 to 1000, optional / nullable.
- `paper_year`: 1900 to 2200, optional / nullable; auto-prefilled from selected document's `academic_year`.
- `page_number`: 1 or more, optional / nullable.
- In edit mode: also allows changing `review_status`.
- Quick review actions on rows/cards: "Review" (marks reviewed), "Reject", and "Reconsider" (re-opens rejected or changes reviewed).

## Topic mapping

- One question can be mapped to multiple topics in the course.
- Add mapping: `POST /past-questions/:id/topics` with `{ topic_id }`.
- Remove mapping: `DELETE /past-questions/:id/topics/:topicId`.
- UI: Uses existing shared `TopicSelect` with `excludeIds` for topics already mapped to prevent duplicate attempts.
- Displays mapped topics on table rows and mobile cards with "+N more" badge and direct modal access.
- Mandatory grounding rule banner displayed prominently:
  *"Only reviewed questions that are mapped to a topic, from ready past-paper documents, count toward topic frequency."*

## UI States

- Loading: `PastPaperSkeleton` with full table and filter shimmers.
- Error: `ErrorState` with retry.
- Empty (no questions): `EmptyState` explaining question bank with "Add Question" button, or warning prompt if no past-paper documents exist yet with a direct link to the Documents tab.
- Empty (filters): Empty card with "No questions match your filters" and a "Clear Filters" action.
- Success: Header, 4 stat chips (Total, Pending, Reviewed, Rejected), frequency grounding rule banner, filter toolbar, desktop table / mobile cards, server-side pagination.

## Acceptance criteria

- [x] Past Papers tab opens the actual Stage 04 page (`/courses/:courseId/past-papers`).
- [x] Questions load from backend with course scoping.
- [x] All filters (search, status, year, document) work together with server-side pagination.
- [x] Add question works with past-paper document selector and academic_year prefill.
- [x] Edit question works and preserves immutable fields.
- [x] Delete question works with `ConfirmDialog`.
- [x] Quick review transitions work (pending -> reviewed, pending -> rejected, reconsider).
- [x] Add topic mapping works via shared `TopicSelect` and prevents duplicates.
- [x] Remove topic mapping works.
- [x] Frequency eligibility hint is displayed.
- [x] All 4 UI states work.
- [x] Mobile responsive cards work (< 992px).
- [x] Stages 01, 02, and 03 remain intact.
- [x] Backend and AI services are untouched.
- [x] Lint passes (0 errors), build passes cleanly.
