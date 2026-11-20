> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.

# Stage 5. Topic insights

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Show per-topic statistics so the student sees what is weak, frequent and neglected. |
| **Depends on** | Stage 3 (and Stage 4 for frequency, Stage 7 for accuracy) |
| **Endpoints** | GET /courses/:id/ai/topic-stats |
| **Route** | /courses/:courseId/insights |
| **Status** | Done (Implemented & Verified) |

**Response Contract**

- `{ course_has_frequency_data: boolean, topics: [ ... ] }`.
- Each topic record contains: `topic_id`, `topic_title`, `parent_topic_id`, `is_leaf`, `papers_with_topic`, `total_ready_papers`, `paper_frequency_percentage`, `attempted_questions`, `correct_answers`, `accuracy_percentage` (null if unassessed), `performance_label`, `last_practised_at`, `days_since_practice`, `exam_date`, `days_to_exam`.

**Screen Implementation**

- **Header Strip**: Title, AI Analytics badge, exam date indicator with countdown pill, and manual refresh button.
- **3 Summary Cards**:
  1. Weak Topics: Count of leaf topics with `< 50%` accuracy (`performance_label === 'Weak'`).
  2. Not Yet Practised: Count of leaf topics with `0` practice attempts.
  3. Exam Countdown: Remaining days to exam (`days_to_exam`), formatted date, or link to Overview tab if unscheduled.
- **Grounding Notice**: Rendered when `course_has_frequency_data` is `false`: "No past-paper data yet. Map reviewed past-paper questions to topics (Stage 4 screen) to see how often topics appear." with link to Past Papers tab (`coursePath(courseId, COURSE_TAB.PAST_PAPERS)`).
- **Responsive Table & Cards Architecture**:
  - Filter by search query, topic type (Leaf only vs Parent only), and performance label.
  - Sort by curriculum hierarchy (default), exam frequency, weakest first, accuracy, attempts, recency, and title.
  - Desktop (>= 992px): Fixed 8-column layout (`table-layout: fixed; width: 100%`) with guaranteed column boundaries:
    1. Topic (32%): Indented children (`ps-3` with `bi-arrow-return-right`), folder/document icons, text truncation with tooltip.
    2. Exam Frequency (12%): Progress bar + % + paper counts, or `—`.
    3. Accuracy (10%): Color-coded % (green/amber/red) or `—`.
    4. Performance (13%): Semantic badge (`TopicPerformanceBadge`) or `Parent Unit` pill.
    5. Attempts (9%): Total attempts + correct answers, or unit-level aggregate.
    6. Last Practised (11%): Formatted date (`Nov 18, 2026`) or `—`.
    7. Recency (6%): `Today`, `Yesterday`, `Xd ago`, or `Never`.
    8. Action (7%): Non-wrapping `[⚡ Practise]` button for leaf topics, or `Unit overview` for parent units.
  - Mobile & Tablet (< 992px): Clean stacked card layout (`TopicInsightsMobileCard`) with title, hierarchy tags, metrics grid, and full-width Practise button.
  - Semantic label colors: Strong green, Developing amber, Weak red, Not Yet Assessed grey.

**Preconditions & Edge Cases**

- At least one topic exists. If none, renders `EmptyState` linking to the Syllabus tab.
- If `course_has_frequency_data` is false, renders the frequency notice banner while still displaying topics and practice statistics.
- If `accuracy_percentage` is null, displays `—` (never falsely display `0%`).
- Loading state renders `TopicInsightsSkeleton`.
- Error state renders `ErrorState` with retry callback and `request_id`.

**Acceptance Criteria Verified**

- Numbers match SQL view `topic_ai_stats`.
- The empty course and the "no frequency data" cases both render cleanly without errors.
- `npm run lint` passes with 0 errors.
- `npm run build` succeeds cleanly.
