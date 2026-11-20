> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.
> Split suggestion: 8A agents dashboard, 8B study plan, 8C learning path and subtree buttons on the syllabus screen.

# Stage 8. Agents dashboard, study plan and learning paths

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Show the study advisor: alerts, reminders, the best next topic, a revision order, and a dated study plan. |
| **Depends on** | Stages 3, 5 and 7 |
| **Endpoints** | POST /courses/:id/ai/agents/dashboard POST /courses/:id/ai/agents/study-plan/generate POST /courses/:id/ai/agents/study-plan/current POST /courses/:id/ai/agents/study-plan/complete POST /courses/:id/ai/agents/prerequisites/:topicId POST /courses/:id/ai/agents/syllabus/:topicId/subtree |

**Note**

- These are POST requests even for reading. Send an empty JSON body {} for dashboard, generate and current.

**Agent dashboard**

- Response: { study_alerts, topic_reminders, recommended_next_action, quick_revision_order }.

- study_alerts: items { type: weak_topic or failed_document, topic_id or document_id, message, priority (high or medium) }. Weak topic means at least 3 attempts and accuracy below 50%.

- topic_reminders: items { topic_id, topic_title, message, reason (no_practice_history or inactive_topic), days_since_practice, attempts }. Inactive means 7 or more days.

- recommended_next_action: null or { topic_id, topic_title, utility_score, reasons[] }. Show as the main card with a "Practise this topic" button.

- quick_revision_order: topic statistics each with utility_score, highest first. Show as a ranked list with a score bar.

- Wire buttons: weak topic leads to Practice with the topic preselected; failed document leads to the Documents tab (retry).

- An empty course returns empty lists and null; show friendly empty states, not errors.

**Study plan**

- Preconditions the UI must enforce: the course has an exam date in the future, and at least one leaf topic exists. Otherwise disable "Generate plan" and say what is missing (with a link to edit the course).

- Generate returns { plan: { id, exam_date, status, summary }, items: [ ... ] }. Generating again archives the previous plan, so confirm first: "This replaces your current plan."

- Current returns null when there is no active plan, otherwise the same { plan, items } shape. Show a "No plan yet" state with the Generate button.

- Item fields: id, topic_id, planned_date, position, utility_score, reason, is_done, done_at. Items do not include the topic title; join with the topic list from Stage 3 or Stage 5.

- Display grouped by date (agenda or calendar list), with reason text and a checkbox. Ticking calls complete with { item_id } and updates the item with is_done and done_at. Show overall progress (done of total).

- Past dates with unfinished items are highlighted as overdue. Plans put one topic on each day and, when there are more topics than days, the remaining topics are placed on the last available day; show a note if a date holds many topics.

**Learning path and subtree (used from the Syllabus screen)**

- Prerequisite path: POST agents/prerequisites/:topicId returns an ordered array [ { topic_id, topic_title, position } ] from the most basic topic to the target. Show as a numbered path or stepper. A topic without prerequisites returns only itself.

- Subtree: POST agents/syllabus/:topicId/subtree returns [ { topic_id, depth, topic_title } ] with the topic and all descendants. Show as an indented list; use it to start practice across a unit.

- An unknown topic returns an error that arrives as 503; only offer these actions for topics that exist in the loaded tree.

**Acceptance criteria**

- With data from Stages 4 and 7 the dashboard shows a recommended topic with reasons.

- Generate a plan, tick an item, refresh, and the tick persists. Regenerating asks for confirmation and replaces the plan.
