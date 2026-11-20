> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.

# Stage 10. Dashboard integration, navigation, polish and tests

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Finish the product: connect the main dashboard, clean navigation, make every screen robust and tested. |
| **Depends on** | Stages 1 to 9 |
| **Endpoints** | GET /courses, agent dashboard per course, GET /auth/me, admin endpoints (unchanged) |

**Build**

- Main dashboard: show the most recently updated courses with exam countdown, and for the selected course the recommended next action and unfinished study-plan items. All AI data is per course, so the dashboard needs a course selector; there is no cross-course AI endpoint.

- Final navigation: mark every shipped tool as available, remove the Coming Soon modal and the FoundationCheck development page.

- Course overview: counts of documents (by status), topics, reviewed questions, next exam date.

- Consistent empty, loading and error states on every screen; error boundary at route level (RouteError already exists).

- Accessibility: labels on inputs, focus management in modals, keyboard operation of the quiz board and chat, colour is never the only status signal.

- Responsive layouts down to phone width, including tables (horizontal scroll) and the chat.

- Tests: add Vitest and React Testing Library. Cover route guards, form validation (courses, documents, topics, past questions), the document status polling hook, the practice session flow and the quiz board. Add npm scripts test and test:coverage.

- Run npm run lint and npm run build with no errors.

**Acceptance criteria**

- A new user can complete the whole journey: register, create course with exam date, upload documents, add topics, add and map past questions, chat, practise, view insights, generate a plan, play a duel.

- Lint and build pass; the test suite passes.
