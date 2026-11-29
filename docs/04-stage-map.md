# Stage map and status

Update the checkboxes at the end of every session. Status values: not started, in progress, done, partial (say why).

## Status

### Historical Baseline Stages (Stages 0–10)

- [x] Stage 0 Docs scaffold, frontend audit, contract verification, design token gaps
- [x] Stage 1 Course workspace shell, nested routes, exam date
- [x] Stage 2 Documents (not yet run against the live backend, see progress log)
- [x] Stage 3 Syllabus topics and prerequisites
- [x] Stage 4 Past paper questions and topic mapping
- [x] Stage 5 Topic insights
- [x] Stage 6 AI chat with sources (Node backend route registered, D-01 resolved, UI complete)
- [x] Stage 7 Practice
- [x] Stage 8 Agents dashboard, study plan, learning paths
- [x] Stage 9 Quiz duel
- [x] Stage 10 Dashboard integration, navigation, polish, tests

### New Implementation Roadmap Stages (Stages F0–F18)

- [x] Stage F0 Baseline check, documentation refresh and shared helpers
- [x] Stage F1 Password recovery screens
- [x] Stage F2 Full profile and delete account
- [x] Stage F3 Course hours per day
- [x] Stage F4 Notifications bell
- [x] Stage F5 Extraction retry and extraction hints
- [x] Stage F6 AI-extracted data review experience
- [x] Stage F7 Chat options and evidence rating
- [x] Stage F8 Chat history and resume
- [x] Stage F9 Format-aware practice (true/false, short answer, long answer)
- [x] Stage F10 Past-paper practice and branch practice
- [x] Stage F11 Practice feedback, session report, attempt history and mistake review
- [x] Stage F12 Study plan upgrades and activity timeline
- [x] Stage F13 Course dashboard integration
- [x] Stage F14 Insights A: priority ranking, topic evidence and paper insights
- [x] Stage F15 Insights B: coverage, gaps and material linking
- [x] Stage F16 Insights C: knowledge map and priority weights
- [x] Stage F17 Admin: suspend and restore, jobs monitor, real health
- [x] Stage F18 Quota experience, regression pass and polish

### Verification & Activation Stages

- [x] Stage V1 Activate B1/B2 priority weight editing, verify quota badge, and run 4-table column audit
- [x] Stage V2 ML foundation and shared ML UI components
- [x] Stage V3 AI Models Console (?view=models), TopicClassifierPanel & DifficultyModelPanel
- [x] Stage V4 Past Papers AI topic suggestions drawer, batch save, and Confirm/Reject chips
- [x] Stage V5 Difficulty Prediction on Past Papers (DifficultyBadge, PredictDifficultyDialog & filter)
- [x] Stage V6 Student Topic Readiness (?view=readiness & Course Overview Readiness card)
- [x] Stage V7 Learning Patterns view (?view=patterns inside Insights)
- [x] Stage V8 Admin Global Models page (/admin/models)
- [x] Stage V9 Cross-feature contextual links & guidance
- [x] Stage V10 Version 04 regression pass, documentation sync & release summary

## Notes on splitting

Heavy stages may be run in smaller prompts:

- Split suggestion: 2A upload form and list, 2B polling, retry, download, delete and the useReadyDocuments hook.
- Split suggestion: 3A topic tree, 3B prerequisites and the shared TopicSelect. The Stage 8 buttons are NOT part of Stage 3.
- Split suggestion: 7A generate questions and question bank, 7B practice session, answering and summary.
- Split suggestion: 8A agents dashboard, 8B study plan, 8C learning path and subtree buttons on the syllabus screen.

When a stage is split, tick the sub parts in the progress log and tick the stage here only when all parts are done.

## Feature inventory

Source tells you which backend provides the feature. "Node" features are database operations done by Express. "AI" features are executed by the Python service and reached through Node.

| **#** | **Feature** | **Source** | **Frontend** | **Stage** |
| --- | --- | --- | --- | --- |
| **F1** | Register, login, refresh, logout, current user, edit profile | Node | Built | - |
| **F2** | Course CRUD with search, sort, pagination | Node | Built | 1 |
| **F3** | Course exam date (feeds study plan and urgency) | Node | Built | 1 |
| **F4** | Admin stats, users list, courses list | Node | Built | - |
| **F5** | PDF upload, list, filter, status, download, retry, delete | Node (+ AI worker processes the file) | Built | 2 |
| **F6** | Syllabus topics tree: create, edit, reorder, review, delete | Node | Built | 3 |
| **F7** | Topic prerequisites: add, remove, list | Node | Built | 3 |
| **F8** | Past-paper questions: CRUD, filters, review status | Node | Built | 4 |
| **F9** | Map past-paper questions to topics | Node | Built | 4 |
| **F10** | Topic statistics (frequency, accuracy, recency, exam urgency) | AI | Built | 5 |
| **F11** | AI chat grounded in uploaded material, with sources | AI | Built | 6 |
| **F12** | Generate MCQ practice questions from a document and topic | AI | Built | 7 |
| **F13** | Question bank listing | AI | Built | 7 |
| **F14** | Practice session: start, answer, score, progress, summary | AI | Built | 7 |
| **F15** | Agent dashboard: alerts, reminders, next best topic, revision order | AI | Built | 8 |
| **F16** | Study plan: generate, view current, tick items done | AI | Built | 8 |
| **F17** | Prerequisite learning path (BFS) and topic subtree (DFS) | AI | Built | 8 |
| **F18** | Quiz duel (Tic-Tac-Toe against minimax AI) | AI | Built | 9 |
| **F19** | Global dashboard, navigation, polish, tests | Frontend | Built | 10 |



## Dependencies and order

| **Stage** | **Name** | **Depends on** | **Result the user sees** |
| --- | --- | --- | --- |
| **1** | Course workspace shell, routing, exam date | Existing courses | A course page with real tabs and an exam date |
| **2** | Documents | 1 | Upload PDFs and watch them become ready |
| **3** | Syllabus topics and prerequisites | 1 | Build the topic tree for a course |
| **4** | Past-paper questions and mapping | 2, 3 | Record exam questions and link them to topics |
| **5** | Topic insights | 3 (4 for frequency) | See which topics are weak and frequent |
| **6** | AI chat | 2, backend fix D-01 | Ask questions and get cited answers |
| **7** | Practice | 2, 3 | Generate and take MCQ practice |
| **8** | Agents dashboard and study plan | 3, 5, 7 | Get next-step advice and a dated plan |
| **9** | Quiz duel | 7 | Play Tic-Tac-Toe by answering questions |
| **10** | Dashboard, navigation, polish, tests | All | A finished, consistent product |

Stages 2 and 3 can be built in either order. Stages 6 and 7 are independent of each other once documents work.
