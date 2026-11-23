# Stage F3 Implementation Report: Course Hours Per Day

**CourseMind AI — University Academic Exam-Preparation SaaS Platform**
**Date:** 2026-11-23
**Stage:** Stage F3 — Course Hours Per Day
**Status:** Completed & Verified

---

## 1. Overview & Objective

The objective of **Stage F3** was to allow students to configure their daily study time commitment (`hours_per_day`) when creating or editing a course workspace. This study time budget is directly consumed by the goal-based study planner and AI agents to calculate daily milestone pacing and schedule revision tasks leading up to the final exam.

### Backend Protection Rules Adherence
- **Frontend Only:** Strictly no files modified in `CourseMind_AI_Backend_Repo` or `CourseMind_AI_AI_Services`.
- **Database & Schemas:** No SQL or schema migrations executed.
- **Dependencies:** 0 new npm packages installed.
- **Contracts Respected:** Aligned with `createCourseSchema` and `updateCourseSchema` in `course.validation.js` (`hours_per_day: number min(0.5) max(12) optional, never null`).

---

## 2. Changes Implemented

### 2.1 Form Validation & Data Sanitization (`src/features/courses/schemas.js`)
- Added `hoursPerDayField` to `courseFormSchema` with `z.preprocess`:
  - Enforces minimum study time of `0.5` hours (30 minutes).
  - Enforces maximum study time of `12.0` hours per day.
  - Defaults to `2.0` hours when empty or unspecified.
  - Rejects non-numeric, negative, `<0.5`, or `>12.0` values with descriptive error messages.
- Updated `sanitizeCoursePayload`:
  - **Create Mode (`!isEdit`):** Guarantees `hours_per_day` is emitted as a valid JavaScript number (defaulting to 2.0).
  - **Edit Mode (`isEdit: true`):** Smart diffing logic only includes `hours_per_day` in the PATCH payload if the user actually modified it compared to the original course's value.
  - Strips empty/null values to satisfy backend `.strict()` requirements without sending unexpected nulls.

### 2.2 Course Creation and Edit Modal (`src/features/courses/components/CourseFormModal.jsx`)
- Integrated `hours_per_day` into form state and `useWatch`.
- Initialized form reset with `course.hours_per_day != null ? Number(course.hours_per_day) : 2` for edit mode and `2` for create mode.
- Rendered numeric input with `step="0.5"`, `min="0.5"`, `max="12"`, helper text: *"Used by your study plan. (0.5 to 12 hrs/day)"*.
- Added 1-click quick preset chips (`1 hr`, `2 hrs (Default)`, `3 hrs`, `4 hrs`) with active state styling.
- Added adaptive study plan calibration callout card explaining how `exam_date` and `hours_per_day` work together.

### 2.3 Course Overview Tab (`src/features/courses/components/CourseOverview.jsx`)
- Added **Daily study time** to the **Course details** definition list (`<dl className="course-details">`).
- Displays formatted value: `${course.hours_per_day || 2} hrs/day`.

### 2.4 Exam Countdown Card (`src/features/courses/components/ExamCountdownCard.jsx` & `CourseWorkspaceHeader.jsx`)
- Wired `hours_per_day` from `course` to `ExamCountdownCard`.
- **Missing Exam Date State:** Updated text to:
  > *"No exam date set. Add an exam date to enable your personalized study plan."*
  Includes Set Exam Date action button and displays current daily pacing target.
- **Active Exam Date State:** Preserves countdown and displays study commitment badge alongside the exam date.

### 2.5 Course Cards & List Row (`src/features/courses/components/CourseCard.jsx` & `CourseRow.jsx`)
- Added a subtle daily study hours badge (`<i className="bi bi-clock-history me-1 text-primary" /> {hours} hrs/day`) to each course card header pill list.
- Added pacing indicator to horizontal list rows in `CourseRow.jsx`.

---

## 3. Verification & Quality Assurance

### 3.1 Unit Assertions (`scratch/verify-f3-direct.mjs`)
- Tested valid boundary values (`0.5`, `1`, `2`, `2.5`, `12`, `'12'`, `''`, `null` default): **All Passed**.
- Tested invalid rejection cases (`0.4`, `'0.4'`, `0`, `-1`, `12.1`, `'12.5'`, `'abc'`): **All Rejected as Expected**.
- Tested payload generation in Create Mode: Emits `{ title, ..., hours_per_day: 3.5 }` as a number.
- Tested PATCH diffing in Edit Mode:
  - When changed (`2` -> `4`): Payload includes `hours_per_day: 4`.
  - When unchanged (`2` -> `2`): Payload omits `hours_per_day`.
  - When unchanged with postgres numeric string (`'2.00'` -> `2`): Payload omits `hours_per_day`.

### 3.2 Linter & Type Safety
- Ran `npx oxlint src/features/courses`:
  `Found 0 warnings and 0 errors. Finished in 139ms on 24 files with 104 rules using 8 threads.`

### 3.3 Production Build
- Ran `npm run build`:
  `✓ 803 modules transformed.`
  `✓ built in 6.30s` (all bundles emitted cleanly without error).

---

## 4. Deliverables Summary

| File | Change Type | Purpose |
|---|---|---|
| `src/features/courses/schemas.js` | Modified | Added `hours_per_day` Zod schema and diffing in `sanitizeCoursePayload` |
| `src/features/courses/components/CourseFormModal.jsx` | Modified | Added daily hours input, quick presets, and calibration info |
| `src/features/courses/components/CourseOverview.jsx` | Modified | Added "Daily study time" to course details list |
| `src/features/courses/components/ExamCountdownCard.jsx` | Modified | Added study plan missing exam date hint and pacing badges |
| `src/features/courses/components/CourseWorkspaceHeader.jsx` | Modified | Wired `hours_per_day` prop to `ExamCountdownCard` |
| `src/features/courses/components/CourseCard.jsx` | Modified | Added daily study hours pill badge |
| `src/features/courses/components/CourseRow.jsx` | Modified | Added daily study hours indicator in list view |
| `docs/04-stage-map.md` | Modified | Marked Stage F3 as completed (`[x]`) |
| `docs/08-implementation-roadmap.md` | Modified | Marked Stage F3 as `[COMPLETED]` |
| `docs/05-progress-log.md` | Modified | Documented implementation progress and verification evidence |
| `docs/reports/stage-F3-implementation-report.md` | Created | Comprehensive stage implementation report |
| `docs/prompts/stage-F3-prompt.md` | Created | Stage F3 prompt archive |
