> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.

# Stage 1. Course workspace shell, routing and exam date

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Turn the course detail page into a workspace with one real route per study tool, and add the exam date to courses. |
| **Depends on** | Existing course screens |
| **Endpoints** | GET /courses/:id, PATCH /courses/:id, POST /courses (exam_date field) |

**Build**

- Add exam_date to the course create and edit form and Zod schema: optional date input, sent as YYYY-MM-DD, cleared by sending null or an empty value. Reject non-real dates.

- Show the exam date and "N days left" on the course overview (use days_to_exam when available, otherwise compute from the date).

- Create a CourseWorkspaceLayout (course header plus tab bar plus Outlet). Add nested routes under /courses/:courseId: overview, documents, syllabus, past-papers, chat, practice, quiz-duel, insights, study-plan.

- Add route constants in constants/routes.js and course-scoped path helpers (for example coursePath(courseId, "documents")). Keep lazy loading.

- Replace the "Coming soon" modal with the real tabs as each stage ships. Until a stage ships, its tab shows an EmptyState.

- Fix the sidebar: STUDY TOOLS items currently point to global paths (/syllabus, /practice) that have no course context. Either remove them in favour of the course tabs, or make them open a course picker. Pick one and apply it consistently.

**Shared building blocks to add now**

- A response helper that unwraps { success, data, meta }.

- A getErrorMessage that reads error.code and details (extend the existing util).

- A usePolling-friendly query setup (refetchInterval that can be a function).

- A reusable CoursePicker component and a TopicSelect component (used in Stages 5 to 9).

**Acceptance criteria**

- A course can be created and edited with and without an exam date; invalid dates show an inline error.

- Each tab has its own URL; refreshing the page keeps the tab; the browser back button works.

- A course that does not exist shows the not-found state, not a blank page.
