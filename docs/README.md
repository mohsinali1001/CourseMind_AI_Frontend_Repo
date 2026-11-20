# CourseMind AI frontend: docs hub

This folder is the memory of the frontend build. A model starting a new session has no memory of earlier sessions, so everything it needs is here. Read this file first, every time.

## Read order at the start of every session

1. `00-rules.md` hard rules. Read it fully, every session.
2. `01-project-map.md` what the project is and what the frontend already has.
3. `02-api-contract.md` how the backend behaves. The only API the browser may call.
4. `03-design-guide.md` how to use the design reference.
5. `04-stage-map.md` which stages exist and which are done.
6. `05-progress-log.md` what earlier sessions did. Read the last two entries at least.
7. `06-backend-issues.md` known backend gaps and the workarounds to use.
8. `07-frontend-audit.md` the verified state of the frontend code (written in Stage 0).
9. `stages/stage-XX.md` the one stage you were asked to build. Only that one.

## Start of session ritual

- Confirm in one short message which stage you are about to build and which earlier stages the stage map says are done.
- If a stage the current one depends on is not marked done, stop and say so.
- Do not start coding until the docs above are read.

## End of session ritual (never skip)

1. Run `npm run lint` and `npm run build` in the frontend folder. Fix what your stage broke.
2. Append an entry to `05-progress-log.md` using the template inside it.
3. Tick the stage in `04-stage-map.md`, or mark it partial with the reason.
4. Add anything you found wrong in the backend to `06-backend-issues.md`. Report it, never fix it.
5. If you made a decision the next stage must know about (a shared component, a hook name, a route helper), write it in the progress log under Decisions and API for later stages.
6. Stop. Do not start the next stage.

## Folder layout

```
docs/
  README.md
  00-rules.md
  01-project-map.md
  02-api-contract.md
  03-design-guide.md
  04-stage-map.md
  05-progress-log.md
  06-backend-issues.md
  07-frontend-audit.md        (created in Stage 0)
  reference/DESIGN.md         (design reference, read only)
  stages/stage-00.md ... stage-10.md
  prompts/                    (the prompt used for each stage, for the record)
```
