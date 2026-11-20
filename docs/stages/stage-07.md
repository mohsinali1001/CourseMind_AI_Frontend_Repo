> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.
> Split suggestion: 7A generate questions and question bank, 7B practice session, answering and summary.

# Stage 7. Practice: generate, take and review MCQs

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Create multiple-choice questions from course material and run scored practice sessions. |
| **Depends on** | Stages 2 and 3 |
| **Endpoints** | POST /courses/:id/ai/practice/generate POST /courses/:id/ai/practice/questions POST /courses/:id/ai/practice/sessions POST /courses/:id/ai/practice/sessions/:sessionId/attempts |

**Step A: generate questions**

- Form: topic (required, TopicSelect), source document (required, a ready document), number_of_questions (1 to 20, default 5), difficulty (easy, medium, hard, default medium).

- Response (201): { topic_id, document_id, generated_count, question_ids }. Show "N questions added to your bank" with a "Practise now" button.

- This calls Gemini and can be slow: use the longer timeout and a progress state. Guard against double clicks.

- Preconditions the UI must check, because failures arrive only as 503: the topic exists, the document is ready, the document has text.

**Step B: question bank**

- POST /practice/questions with { topic_id (optional), limit (1 to 100, default 20) } returns the saved questions for the course. Each question has an id, question_text, difficulty and its four options (id, option_text, option_order). The correct answer is never included. Verify the exact response shape with one real call.

- Show a selectable list (checkboxes) filtered by topic, and a "Start practice with N selected" button.

**Step C: start a session**

- POST /practice/sessions with { topic_id (optional), question_ids: 1 to 50 unique ids }. If topic_id is given, every question must belong to that topic.

- Response: { session_id, total_questions, questions: [ { id, question_text, difficulty, options: [...] } ] } in display order.

- The questions are returned only at start. There is no endpoint to reload or resume a session, so keep the response in state (and sessionStorage) while the session is active.

**Step D: answer questions**

- Show one question at a time with a progress bar (answered of total) and four options. Measure time per question and send response_time_seconds (integer, 0 or more, optional).

- POST /practice/sessions/:sessionId/attempts with { question_id, selected_option_id, response_time_seconds }.

- Response: { attempt_id, is_correct, correct_option: { id, option_text }, explanation, progress: { answered, total, correct, accuracy_percentage, completed } }.

- Immediately show right or wrong, highlight the correct option, show the explanation, then a Next button.

- A question can be answered only once; a completed session accepts no more answers. Disable options after answering.

- When progress.completed is true show a summary: score, accuracy, time, and per-question review (keep the answers in state), with buttons "Practise again" and "Back to insights".

**Acceptance criteria**

- Generate five questions, start a session, answer all, see the summary, and topic accuracy in Stage 5 changes.

- Leaving mid-session and returning shows a "session cannot be resumed" message rather than an error page.

---

## Implementation Details (Stage 7 Built)

- **Constants & Schemas**: `src/features/practice/constants.js`, `src/features/practice/schemas.js` (strict Zod validation for generation, session start 1-50 IDs, attempt submission).
- **Service Layer**: `src/features/practice/services/practice.service.js` (unwrapped with `unwrap(res)`, 60s timeout for MCQ generation).
- **TanStack Query Hooks**:
  - `practiceKeys.js` (query key factory)
  - `usePracticeQuestions.js` (fetches questions bank with topic filter)
  - `useGenerateQuestions.js` (MCQ generation mutation with invalidation and toast feedback)
  - `useStartPracticeSession.js` (initializes session)
  - `useSubmitAttempt.js` (submits attempt and invalidates `['topic-insights', courseId]`)
  - `usePracticeSessionState.js` (coordinates runner, timer, attempt recording, `sessionStorage` sync, and `beforeunload` warning)
- **UI Components**:
  - `PracticeHeader.jsx` (mode navigation & generate button)
  - `PracticeSetupForm.jsx` (MCQ generation modal with `TopicSelect` and ready documents)
  - `PracticeQuestionBank.jsx` (search, topic filter, difficulty filter, selection toolbar)
  - `PracticeQuestionCard.jsx` (question display, expandable options preview, quick solo practice)
  - `PracticeSessionRunner.jsx` (active question runner, per-question timer, options selection, immediate feedback & verified explanation)
  - `PracticeSessionResults.jsx` (score, accuracy %, duration, avg. pace, Stage 5 topic insights sync banner, and full per-question review)
  - `PracticeSkeleton.jsx` (loading placeholders)
- **Page & Route**: `src/features/practice/pages/PracticePage.jsx`, registered in `src/app/router.jsx` on `COURSE_TAB.PRACTICE`.
- **Styles**: `src/styles/_practice.scss` imported in `src/styles/main.scss`.
