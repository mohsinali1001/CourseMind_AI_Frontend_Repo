# Stage 0. Docs scaffold, audit, contract check, design token gaps

> No feature screens in this stage. The goal is that every later session can start from these docs and understand the whole project.

| Item | Detail |
| --- | --- |
| Goal | Make the docs folder accurate and complete, record the real state of the frontend, verify the API contract against the backend code (read only), and fill small gaps in the design tokens. |
| Depends on | Nothing |
| Backend | READ ONLY. No edits. |

## Tasks

### 1. Check the docs scaffold

The docs folder was placed in the frontend project root. Confirm every file listed in `docs/README.md` exists. Do not rewrite the files that are already filled in. Fix only clear errors you can prove from the code.

### 2. Audit the frontend and write `docs/07-frontend-audit.md`

Read the actual frontend code and record:

- Folder tree of `src` (two levels deep under `features`), noting which feature folders are empty.
- Routes: contents of `router.jsx` and `constants/routes.js`, and how lazy loading and guards work.
- `services/apiClient.js`: base URL, timeout, token handling, refresh flow, how errors are thrown.
- `services/queryClient.js` defaults.
- `utils/getErrorMessage.js`: what it handles today and what it does not (error.code, details, request_id).
- Shared components: for each file in `components/ui` and `components/shared`, its props and one line of purpose.
- The courses feature: files, query keys, hooks, the form schema, and where exam_date is missing.
- `constants/navigation.js` and `Sidebar.jsx`: how coming soon items work and where the global study tool links point.
- `CourseDetailPage.jsx` and the course components: what the Coming Soon modal does.
- Existing SCSS partials and what each covers.
- Anything surprising: dead code, duplicate files (for example two LoginPage files exist), missing aliases.

Keep it factual and short. This file is what later sessions use instead of rereading everything.

### 3. Verify the API contract against the backend (read only)

Open the Node backend modules (routes, validation, controller, service) and the AI client. Compare with `02-api-contract.md`. Check especially:

- Every endpoint and method in Appendix A exists and is routed. Confirm D-01 (chat not routed).
- Zod schemas: field names, limits and strictness match the contract.
- Response shape of `POST /courses/:id/ai/practice/questions` (gap G10). Read the controller and the AI service route and write the exact shape.
- How `ai.client.js` maps errors (the generic 503) and what timeout it uses.
- Response shape of topic-stats, agents dashboard, study plan, quiz duel.

Record each difference in `06-backend-issues.md` under Verified differences. If everything matches, say so. Do not edit `02-api-contract.md` silently: if you correct it, mark the correction with a note.

### 4. Design token gaps

Compare `_variables.scss`, `_base.scss` and `_components.scss` with `reference/DESIGN.md` and `03-design-guide.md`. Add ONLY what later stages need and what is missing, in a new partial `_status.scss` (imported in `main.scss`):

- Soft status badge variants: success, warning, danger, neutral, info (soft background, matching text).
- An AI highlight chip class.
- A citation pill class.
- A gradient hairline top accent class for panels.
- A reusable skeleton shimmer class if none exists.

Do not change how any existing screen looks. Do not install packages.

### 5. Finish

- Run `npm run lint` and `npm run build`. Fix only what this stage caused.
- Append the Stage 0 entry to `05-progress-log.md`, tick Stage 0 in `04-stage-map.md`.
- Stop.

## Acceptance criteria

- `docs/07-frontend-audit.md` exists and matches the code.
- `06-backend-issues.md` states for every Appendix A endpoint whether it was found and routed.
- No file outside the frontend folder was changed.
- Existing screens look exactly the same. Lint and build pass.
