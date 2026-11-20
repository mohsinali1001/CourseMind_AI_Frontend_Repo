# Rules (non negotiable)

## 1. The backend is frozen

The workspace holds three codebases:

- Frontend (React + Vite). The only place you may create, edit or delete files.
- Node backend (Express). READ ONLY.
- AI service (Python FastAPI). READ ONLY.

Folder names can differ from these labels. Recognise them by content: `package.json` with `vite` is the frontend, `package.json` with `express` is the Node backend, `requirements.txt` with `fastapi` is the AI service.

Forbidden, no exceptions:

- Editing, creating, renaming, deleting or reformatting any file in the backend or AI service folders.
- Changing the SQL schema or any file under `Schema/` or `SchemaDocs/`.
- Changing backend logic, validation, routes, env files or tests.
- Working around a backend problem by adding a proxy, mock server or fake endpoint to the backend side.
- Running scripts that write to the database.

If something in the backend looks wrong or missing: write it in `06-backend-issues.md` with the file, the line if known, what the frontend needs and what the frontend will do meanwhile. Then continue with the workaround. Never fix it yourself.

You may open backend files to read them. That is encouraged when the contract is unclear.

## 2. The browser talks only to the Node backend

Base URL comes from `VITE_API_URL` (default `http://localhost:5000/api/v1`). The frontend never calls the Python AI service and never holds its secret key. AI features are ordinary Node endpoints under `/courses/:id/ai/...`.

## 3. Scope control

- Build only the stage you were asked for. Do not pre build later stages.
- Do not rewrite or restyle existing finished screens (landing, auth, admin) unless the stage says so.
- Do not add a feature that the backend does not support. The design reference shows more than exists. See `03-design-guide.md` for what to skip.
- Do not add new npm packages without asking the developer first. The stage files name the one exception (Vitest in Stage 10, and it still needs approval).
- Follow the existing folder structure and code style. Read a similar existing file before writing a new one.

## 4. Code rules

- JavaScript (JSX), no TypeScript.
- Use the `@` alias for `src`.
- Feature structure: `features/<name>/services`, `hooks`, `components`, `pages`, `schemas.js`.
- Services contain Axios calls only and return `response.data.data` (plus `meta` for lists).
- Server state through TanStack Query. One query key factory per feature. Course scoped keys always include the courseId.
- Forms use React Hook Form with Zod schemas that mirror backend rules. The backend uses strict schemas and rejects unknown fields, so send only documented fields.
- UI uses Bootstrap 5 and react-bootstrap plus the shared components in `components/ui` and `components/shared`. Styles go in SCSS partials in `src/styles` and are imported in `main.scss`.
- Every screen has four states: loading, error (with retry), empty (with a call to action), success.
- Keep files small and readable. Prefer a new component over a 400 line page.

## 5. When the spec and the running backend disagree

Trust the backend code you can read. Log the difference in `06-backend-issues.md` under Verified differences and build to the real behaviour.

## 6. Reporting

At the end of a stage list every file you created or changed. Be honest about anything not finished or not tested. Do not claim a feature works if you did not run it.

## 7. Global UI checklist (applies to every stage)


- Loading, empty, error and success states exist and are reachable in testing.

- Every mutation shows a toast and updates or invalidates the right queries.

- Destructive actions use ConfirmDialog and describe what else is removed.

- Buttons are disabled while a request is in flight; no double submissions.

- Forms use Zod rules identical to the backend and show server details under the right field.

- Texts never expose internal ids, storage paths or stack traces; unexpected errors show the request_id.

- Course-scoped queries include the courseId in their query key so switching courses never shows stale data.

- Admin users never see another student's documents; the backend returns 404 for them, so handle it as not found.
