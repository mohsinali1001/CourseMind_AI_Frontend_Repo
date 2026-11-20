> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.

# Stage 4. Past-paper questions and topic mapping

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Let students record questions from past exams and link them to topics, because topic frequency is calculated from reviewed, mapped questions. |
| **Depends on** | Stages 2 and 3 |
| **Endpoints** | GET /courses/:courseId/past-questions POST /courses/:courseId/past-questions PATCH /past-questions/:id DELETE /past-questions/:id POST /past-questions/:id/topics DELETE /past-questions/:id/topics/:topicId |

**Question list**

- Filters: review_status, paper_year, document_id, search; pagination (limit up to 50).

- Row shows number, shortened text, type, marks, year, review status badge (pending grey, reviewed green, rejected red), mapped topic chips.

**Create and edit form**

- document_id (required on create): choose from the course documents of type past_paper. The backend only checks that it is a valid id, so the UI must restrict the choice.

- question_text (required, 1 to 5000), question_number (optional, up to 40), question_type (default unknown), marks (0 to 1000, may be empty), paper_year (1900 to 2200, may be empty; prefill from the document academic_year), page_number (1 or more, may be empty).

- Edit also allows review_status. Workflow: pending, then reviewed or rejected.

- Quick actions: "Mark reviewed" and "Reject" without opening the form.

**Topic mapping**

- A multi-select of topics on each question. Adding calls POST { topic_id }; removing calls DELETE with the topic id. A question can map to several topics.

- Show a hint: "Only reviewed questions that are mapped to a topic, from ready past-paper documents, count toward topic frequency."

**Note on automation**

- The AI worker does not extract questions from past papers yet (it only processes documents into searchable text). Questions are entered manually. The schema already has extraction_confidence and ai_suggested mappings for a future feature; do not build UI for them now.

**Acceptance criteria**

- Create a question tied to a past-paper document, map it to two topics, mark it reviewed, and filter by reviewed.

- After this, topic insights (Stage 5) show a frequency above zero for those topics.
