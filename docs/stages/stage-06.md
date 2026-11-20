> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.
> BLOCKER D-01: the chat route is not registered in the backend. Do NOT fix it. Build the UI and handle the 404 as described in `06-backend-issues.md`.

# Stage 6. AI chat with sources

| **Item** | **Detail** |
| --- | --- |
| **Goal** | A chat per course that answers only from the student's uploaded material and cites sources. |
| **Depends on** | Stage 2. The backend route is missing (D-01); the backend is frozen, so the UI handles the 404. |
| **Endpoints** | POST /courses/:id/ai/chat  (NOT YET ROUTED, see below) |

**Backend blocker (defect D-01)**

- The Node controller, service and Zod schema for chat exist, but ai.routes.js does not register the route, so the call returns 404 today.

- DO NOT fix this. The backend is read only for the model. The developer may add the route by hand later. Until then, build the whole UI and when the call returns 404 show: "The AI chat is not enabled on this server yet." Keep the typed question. No fake answers. Once the developer adds the route, the same code must work with no changes.

**Request and response**

- Request: { question: string 3 to 4000 chars, session_id: uuid or null }. Send session_id from the previous answer to continue the same conversation; omit it to start a new one.

- Response: { session_id, message_id, answer, insufficient_evidence: boolean, sources: [ { rank, document_id, document_title, page_start, page_end, similarity, excerpt (up to 500 chars) } ] }.

**Screen**

- Message list (student on one side, assistant on the other), input at the bottom, Send button, Enter to send and Shift+Enter for a new line, character counter, "New conversation" button.

- Keep session_id in component state. There is no endpoint to load past conversations, so history is lost on page reload; optionally mirror the current conversation to sessionStorage.

- Render citations: the answer text contains markers like [1] and [2]. Show a Sources list under the answer with document title, page range, similarity and the excerpt (collapsed). Clicking a marker scrolls to or highlights that source. A link can open the document download (Stage 2).

- When insufficient_evidence is true, show the answer in a neutral "not found in your material" style with a suggestion to upload more documents or rephrase. Sources will be empty.

- Loading state with a typing indicator; use the longer timeout from section 3.6. Disable Send while waiting.

- Errors: 503 shows "The AI assistant is unavailable, try again", keeps the typed question, and offers Retry.

**Preconditions**

- The course has at least one document with status ready. Otherwise disable the input and explain, with a link to the Documents tab.

**Acceptance criteria**

- A question about uploaded material gets an answer with at least one source; a follow-up reuses the same session.

- A question unrelated to the material shows the insufficient-evidence state without an error.
