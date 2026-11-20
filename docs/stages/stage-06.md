# Stage 6: AI Chat with Sources

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Course-scoped AI academic study assistant that answers questions grounded strictly in the student's uploaded materials and cites verifiable sources. |
| **Depends on** | Stage 1 (Course workspace shell) & Stage 2 (Ready documents). |
| **Endpoints** | `POST /courses/:id/ai/chat` (Resolved via D-01 fix in Node backend). |
| **Route** | `/courses/:courseId/chat` (Course tab: `COURSE_TAB.CHAT`). |

---

## 1. Backend Integration & D-01 Resolution

### Status: RESOLVED
- **Root Cause**: The Node controller (`aiController.chat`), service (`aiService.chat`), and validation schema (`chatSchema`) already existed, but `ai.routes.js` lacked `router.post('/chat', ...)`.
- **Changes Applied**:
  - `Backend/src/modules/ai/ai.routes.js`: Imported `chatSchema` from `./ai.validation.js` and registered:
    ```javascript
    router.post(
        '/chat',
        validateRequest({
            params: idParamSchema,
            body: chatSchema,
        }),
        aiController.chat
    );
    ```
  - Added unit test suite `Backend/tests/unit/ai.chat.test.js` validating request parsing, strict schema rejection of extra fields, course ownership verification via `courseService.getById`, proxying through `aiClient.post`, and route registration.
- **Python AI Service**: Confirmed untouched. Reused existing FastAPI route `POST /internal/courses/{course_id}/chat`.

---

## 2. API Contract

### Request
- **Endpoint**: `POST /api/v1/courses/:id/ai/chat`
- **Headers**: `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Body** (Strict Zod schema):
  ```json
  {
    "question": "string (min 3, max 4000 characters, whitespace trimmed)",
    "session_id": "uuid (optional, pass to continue previous conversation)"
  }
  ```

### Response
- **Envelope**:
  ```json
  {
    "success": true,
    "data": {
      "session_id": "c1f7b0f6-932b-42e7-9d7a-d0f507cb7d10",
      "message_id": "e4a2c019-d055-4d76-a05e-8809e334f59c",
      "answer": "Binary search trees maintain sorted order...",
      "insufficient_evidence": false,
      "sources": [
        {
          "rank": 1,
          "document_id": "76ec2f4e-28f4-4df1-8698-33bc93db7ebc",
          "document_title": "Lecture 2 - Trees.pdf",
          "page_start": 4,
          "page_end": 5,
          "similarity": 0.88,
          "excerpt": "A binary search tree has the property that..."
        }
      ]
    }
  }
  ```

### Streaming & History Status
- **Streaming**: NOT supported by Python service or Node backend. Standard HTTP request/response flow with a 60s timeout (`CHAT_TIMEOUT_MS = 60_000`) and typing indicator.
- **Persistent History**: The backend does not expose an endpoint to list past sessions (`GET /courses/:id/ai/chat/sessions` does not exist). Conversation continuity is maintained by passing `session_id` within the active session, mirrored in `sessionStorage` (`coursemind_chat_<courseId>`) for resilience across page reloads.

---

## 3. Frontend Architecture

- **Service**: [chat.service.js](file:///d:/FSD%20project/FSD-project/frontend/src/features/ai-assistant/services/chat.service.js) — calls `POST /courses/:id/ai/chat` with 60s timeout.
- **Hooks**:
  - `chatKeys.js` — Course-scoped query keys.
  - `useSendMessage.js` — Mutation hook for API dispatch.
  - `useChatSession.js` — Coordinates conversation state, optimistic user message appending, assistant response formatting, session ID management, retry handling, and `sessionStorage` caching.
- **Components**:
  - [ChatHeader.jsx](file:///d:/FSD%20project/FSD-project/frontend/src/features/ai-assistant/components/ChatHeader.jsx) — Displays course title, AI grounded badge, ready document count, and "New Chat" button.
  - [ChatEmptyState.jsx](file:///d:/FSD%20project/FSD-project/frontend/src/features/ai-assistant/components/ChatEmptyState.jsx) — Precondition gate: prompts to upload materials if 0 ready documents exist; offers suggested prompt chips if documents are ready.
  - [ChatMessageList.jsx](file:///d:/FSD%20project/FSD-project/frontend/src/features/ai-assistant/components/ChatMessageList.jsx) — Auto-scrolling list of user and assistant messages.
  - [ChatMessage.jsx](file:///d:/FSD%20project/FSD-project/frontend/src/features/ai-assistant/components/ChatMessage.jsx) — User bubble vs assistant synthesis card (`.cm-ai-panel`), with interactive citation tags `[1]` that highlight sources on click.
  - [ChatSourceList.jsx](file:///d:/FSD%20project/FSD-project/frontend/src/features/ai-assistant/components/ChatSourceList.jsx) & [ChatSourceCard.jsx](file:///d:/FSD%20project/FSD-project/frontend/src/features/ai-assistant/components/ChatSourceCard.jsx) — Expandable citation cards with rank, document title, page numbers, similarity match score, excerpt, and document open/download action.
  - [ChatComposer.jsx](file:///d:/FSD%20project/FSD-project/frontend/src/features/ai-assistant/components/ChatComposer.jsx) — Multiline auto-resizing textarea with Enter-to-send, Shift+Enter for newline, character counter (N/4000), and disabled states.
- **Styles**: Scoped partial [_chat.scss](file:///d:/FSD%20project/FSD-project/frontend/src/styles/_chat.scss) imported into `main.scss`.

---

## 4. Verification

- Backend unit tests (`npm run test:unit`): **93 passing tests across 6 suites**.
- Frontend lint (`npx oxlint src/features/ai-assistant`): **0 errors, 0 warnings**.
- Frontend build (`npm run build`): **Succeeded** (`AIChatPage` chunk emitted at 22.71 kB).
