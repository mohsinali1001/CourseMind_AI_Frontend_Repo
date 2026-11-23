# Stage F3 — Course Hours Per Day

## Project Context

You are working on CourseMind AI, a university academic exam-preparation SaaS platform.

The entire project is available in the current workspace, including:

- Frontend repository
- Node.js / Express backend
- Python FastAPI AI services
- Database schema
- Design system (`DESIGN.md`)
- Implemented Features Report
- Frontend Implementation Roadmap
- Existing implementation documentation inside the frontend `docs/` folder

We are implementing the frontend in stages. Previous stages, including F0, F1 and F2, have been completed.

**Current task: Implement Stage F3 — Course Hours Per Day.**

Use the provided Google Stitch reference ZIP for this stage. The ZIP contains the intended UI/UX design.

---

## 1. Mandatory Instructions

Before implementation:

1. Read `docs/00-rules.md`.
2. Read Stage F3 from `docs/08-implementation-roadmap.md`.
3. Review the existing Stage F2 implementation and progress log.
4. Inspect the supplied Stitch reference ZIP and identify the relevant screens and interactions.
5. Inspect only the necessary frontend files and backend contract files.

Do not perform a general project refactoring.

### Backend protection rules

- Frontend implementation only.
- Backend repository is strictly read-only.
- Do not modify:
  - Database schema
  - Migrations or SQL views
  - Node backend files
  - Python AI service files
  - Existing backend routes
  - Validation schemas on the backend
  - Business logic on the backend
- Do not add new npm dependencies without explicit permission.

If you find a backend issue:
- Do not attempt to fix it.
- Log it in `docs/06-backend-issues.md`.
- Continue frontend implementation using appropriate defensive patterns.

---

## 2. Scope of Stage F3

### Feature Overview

Students must be able to specify how many hours per day they plan to study for a course.

This value is used by the Study Planner to calculate the daily revision schedule.

### Requirements

1. **Course Creation:**
   - Add a numeric input for daily study hours.
   - Default value: 2.0 hours.
   - Allowed range: 0.5 to 12.0 hours.
   - Step: 0.5 hours.
   - Helper text: *"Used by your study plan."*
   - Reject values < 0.5 or > 12.0.
   - Ensure the value is submitted as a number, not null.

2. **Course Editing:**
   - Display the existing `hours_per_day` value.
   - Allow the user to update the value.
   - When submitting updates via `PATCH /api/v1/courses/:id`:
     - Only include `hours_per_day` in the payload if it was changed.
     - Ensure the value is a valid number.
     - Never send `null`.

3. **Course Overview Display:**
   - Display the configured daily study time on the course overview screen.
   - Format: e.g. `2 hours/day` or `2 hrs/day`.
   - Ensure this reflects actual course data.

4. **Exam Countdown Card Enhancement:**
   - When an exam date is configured:
     - Keep the countdown functional.
   - When an exam date is NOT configured:
     - Display a hint indicating that the study plan requires an exam date:
       *"Add an exam date to enable your personalized study plan."*
     - Provide an action button or link allowing the user to edit the course and set the exam date.

5. **Course Cards:**
   - Optionally display the daily study hours on the course cards in a subtle, non-intrusive manner.

6. **Regression Prevention:**
   - Ensure all existing functionality from previous stages continues to work.
   - Do not break course creation, editing, deletion, or viewing.
