# Project map

CourseMind AI is an AI powered exam preparation platform for university students. A student creates courses, uploads PDFs (syllabus, lectures, past papers), builds a topic tree, maps past paper questions to topics, chats with an assistant grounded in the uploaded material, practises with generated MCQs, and gets a study plan and agent advice before the exam.

## The three codebases

| Codebase | Tech | Role |
| --- | --- | --- |
| Node backend | Express, Zod, Supabase | Auth, courses, documents, topics, past questions. Proxies AI calls with a secret key. Base path /api/v1 |
| AI service | FastAPI, Gemini, pgvector | Document processing worker, RAG chat, MCQ generation, practice scoring, agents, search algorithms, quiz duel. Not reachable from the browser |
| Frontend | React 19, Vite 8 | What we are building |

Database: Supabase Postgres, schema v2 (see `Schema/` in the backend repo, read only). Key idea of the schema: counts, accuracy and frequency come from SQL views (`topic_ai_stats`), and the AI only ranks and suggests.

## Frontend stack (already installed)

| Concern | Use |
| --- | --- |
| Framework and build | React 19, Vite 8, alias @ for src |
| Routing | React Router 7, lazy routes in `src/app/router.jsx`, paths in `src/constants/routes.js` |
| Server state | TanStack Query 5 (`src/services/queryClient.js`) |
| HTTP | Axios client `src/services/apiClient.js`: Bearer token, refreshes once on 401, single flight refresh, 20 s timeout |
| Forms | React Hook Form + Zod (see `features/courses/schemas.js`) |
| UI | Bootstrap 5, react-bootstrap, shared components in `src/components/ui` and `src/components/shared` |
| Feedback | react-hot-toast |
| Styles | SCSS in `src/styles` (tokens in `_variables.scss`, CSS variables in `_base.scss`) |
| Icons | Bootstrap Icons |
| Font | Plus Jakarta Sans |

## What the frontend already has


| **Area** | **State** | **Notes** |
| --- | --- | --- |
| **Landing page** | Built | Hero, problem, features, steps, CTA |
| **Register, login, logout, profile edit** | Built | Token storage, silent refresh, guest and protected route guards |
| **Dashboard** | Built | Personalized welcome, live metrics, upcoming exams countdown, course-scoped AI advisor, recent courses shelf, 8-tool ecosystem guide (Stage 10) |
| **My Courses (list, search, sort, paginate, create, edit, delete)** | Built | Includes exam_date for study plan urgency and countdowns |
| **Course workspace & nested routes** | Built | Overview and 8 core study tool tabs with real routes, zero placeholder modals |
| **Admin (stats, users, courses)** | Built | Admin-only route guard |
| **Documents, syllabus, past papers, topic insights, AI chat, practice, study plan** | Built | Stages 2, 3, 4, 5, 6, 7, and 8 shipped |
| **Quiz duel** | Built | Stage 9 |



## Structure to follow for every new feature


Empty folders already exist for documents, syllabus, past-papers, ai-assistant, practice and analytics, each with components, hooks, services and pages. Use them.

features/<name>/services/<name>.service.js   // axios calls only, returns response.data.data

features/<name>/hooks/use<Thing>.js            // TanStack Query hooks and mutations

features/<name>/components/*.jsx                // presentational pieces

features/<name>/pages/<Name>Page.jsx           // route-level screen

features/<name>/schemas.js                      // Zod schemas mirroring backend rules

- Add a query-key factory per feature (for example documentKeys.list(courseId, filters)) and invalidate precisely after mutations.

- Every screen needs four states: loading (skeleton or loader), error (ErrorState with retry), empty (EmptyState with a call to action) and success.

- Mirror backend validation in Zod so users see errors before the request. The backend rejects unknown fields (strict schemas), so send only documented fields.
