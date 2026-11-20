> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.
> Split suggestion: 3A topic tree, 3B prerequisites and the shared TopicSelect. The Stage 8 buttons are NOT part of Stage 3.
> **Status: DONE (2026-11-20) — lint 0 errors, build ✓ 689 modules**

# Stage 3. Syllabus topics and prerequisites

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Let students build and review the topic tree for each course, including prerequisite links. |
| **Depends on** | Stage 1 |
| **Endpoints** | GET /courses/:courseId/topics POST /courses/:courseId/topics PATCH /topics/:id DELETE /topics/:id GET /courses/:courseId/prerequisites POST /courses/:courseId/prerequisites DELETE /prerequisites/:id |

**Topic tree**

- GET returns a flat list. Each topic has id, title, description, parent_topic_id, position, origin, reviewed, source_page_start, source_page_end, created_at, updated_at. Build the tree on the client from parent_topic_id and sort by position.

- Create: title (required, 1 to 250 chars), description (optional, up to 2000), parent_topic_id (optional, must be a topic in the same course), position (0 to 100000), reviewed (boolean).

- Edit any field with PATCH (at least one field). Support "move under another topic" and "make top level" (parent_topic_id null).

- The backend blocks cycles and parents from other courses; show its message if it refuses a move. Offer only valid parents in the picker (not the topic itself or its descendants).

- Reordering: update position values for the moved items. Keep it simple (move up and move down buttons) before adding drag and drop.

- A "Reviewed" toggle per topic. Topics created by AI (origin ai_extracted) show a small badge; today every topic is manual because the extraction job is not implemented in the AI worker.

- Delete with ConfirmDialog. Children of a deleted topic become top-level topics; tell the user this in the dialog.

- Show a summary line: total topics, reviewed count.

**Prerequisites**

- Each edge means "topic_id requires prerequisite_topic_id first". Create with POST { topic_id, prerequisite_topic_id }. A topic cannot require itself; both topics must be in the course.

- UI on the topic detail panel: "Requires" list (add with a TopicSelect, remove with an x) and "Required by" list (read only, derived from the list).

- GET returns all edges of the course; cache once and derive both lists.

- Duplicate edges return a conflict error; show it as a message.

**Added in Stage 8**

- Two buttons per topic: "Learning path" (prerequisite chain) and "Show subtree". They use AI-service endpoints and are specified in Stage 8.

**Acceptance criteria**

- Create three levels of topics, move a topic, and the tree redraws correctly after a refresh.

- Adding a prerequisite shows on both topics. Deleting a topic removes its edges.

- The same TopicSelect component works in Stages 4, 5, 7, 8 and 9.
