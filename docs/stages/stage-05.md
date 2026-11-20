> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.

# Stage 5. Topic insights

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Show per-topic statistics so the student sees what is weak, frequent and neglected. |
| **Depends on** | Stage 3 (and Stage 4 for frequency, Stage 7 for accuracy) |
| **Endpoints** | GET /courses/:id/ai/topic-stats |

**Response**

- { course_has_frequency_data: boolean, topics: [ ... ] }.

- Each topic has: topic_id, topic_title, parent_topic_id, is_leaf, papers_with_topic, total_ready_papers, paper_frequency_percentage, attempted_questions, correct_answers, accuracy_percentage (null if none), performance_label, last_practised_at, days_since_practice, exam_date, days_to_exam.

**Screen**

- Table or cards sorted by a chosen column. Columns: topic, frequency %, accuracy %, label badge, attempts, last practised, days since practice.

- Label colours: Strong green, Developing amber, Weak red, Not Yet Assessed grey.

- When course_has_frequency_data is false show a banner: "No past-paper data yet. Map reviewed past-paper questions to topics (Stage 4 screen) to see how often topics appear." with a link to the Past Papers tab.

- Header strip: exam date and days left, count of weak topics, count not yet practised.

- Rows for parent topics (is_leaf false) can be grouped or dimmed; recommendations use leaf topics only.

- Each row has a "Practise" button that opens Practice (Stage 7) with the topic preselected.

- Charts are optional. If added, use simple CSS bars; do not add a chart library without approval.

**Preconditions**

- At least one topic exists. If none, show an EmptyState linking to the Syllabus tab.

**Acceptance criteria**

- Numbers match what the student did in Stages 4 and 7.

- The empty course and the "no frequency data" cases both render without errors.
