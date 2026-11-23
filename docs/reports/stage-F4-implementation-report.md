# Stage F4 Implementation Report: Notifications Bell

**CourseMind AI — University Academic Exam-Preparation SaaS Platform**
**Date:** 2026-11-23
**Stage:** Stage F4 — Notifications Bell
**Status:** Completed & Verified

---

## 1. Overview & Objective

The objective of **Stage F4** was to implement a responsive, SaaS-grade notification bell in the authenticated navbar that connects to the backend notification system. The AI processing workers generate notifications when course documents become ready (indexed) or fail to parse. Students can now view recent notifications, monitor unread counts, mark items as read, and deep-link directly into the related course's Documents tab.

### Backend Protection Rules Adherence
- **Frontend Only:** Zero modifications to `CourseMind_AI_Backend_Repo` or `CourseMind_AI_AI_Services`.
- **Database & Schemas:** No SQL changes, no database schema migrations.
- **Dependencies:** 0 new npm packages installed.
- **API Contracts:** Fully verified against `notification.service.js`, `notification.controller.js`, and `document.service.js` in the Node backend.
- **Constraints Honored:** Strictly no mark-all-read endpoint added or called.

---

## 2. API Contract & Response Envelope Findings

### 2.1 Backend Contract Inspection
- **List Endpoint:** `GET /api/v1/notifications?limit=30`
  - Validated by `notificationQuerySchema` (`limit: z.coerce.number().int().min(1).max(100).default(30)`).
  - Controller responds via `sendSuccess(res, data)` where `data` is:
    ```json
    {
      "notifications": [
        {
          "id": "uuid",
          "document_id": "uuid | null",
          "notification_type": "document_ready | document_failed",
          "title": "string",
          "message": "string",
          "is_read": false,
          "read_at": "ISO date | null",
          "metadata": { "document_id": "uuid" },
          "created_at": "ISO date"
        }
      ],
      "unread_count": 3
    }
    ```
  - Unwrapped via `unwrap(response)` into `{ notifications, unread_count }`.

- **Mark Read Endpoint:** `PATCH /api/v1/notifications/:id/read`
  - Validated by `idParamSchema`.
  - Marks notification as read in database (`is_read: true, read_at: timestamp`).
  - Returns updated notification object unwrapped with `unwrap(response)`.

- **Document Deep-Linking Contract:**
  - `metadata` holds only `document_id`. To discover the `course_id`, the frontend calls `documentService.getById(document_id)` (`GET /api/v1/documents/:id`).
  - The document object provides `course_id`, enabling navigation via `coursePath(course_id, COURSE_TAB.DOCUMENTS)`.

---

## 3. Implementation Details

### 3.1 Service & Query Keys (`src/features/notifications/`)
- `services/notification.service.js`:
  - `list(limit = 30)`: Axios call with params to `GET /notifications`.
  - `markRead(id)`: Axios call to `PATCH /notifications/:id/read`.
- `hooks/notificationKeys.js`:
  - Centralized TanStack Query key factory: `notificationKeys.all`, `notificationKeys.lists()`, `notificationKeys.list(limit)`.

### 3.2 Hooks (`src/features/notifications/hooks/`)
- `useNotifications.js`:
  - Defaults to limit 30.
  - Automatically refetches every 30 seconds (`30_000` ms) while the browser tab is active.
  - Sets `refetchIntervalInBackground: false` to stop polling when backgrounded.
  - Pauses polling if the query enters an error state to prevent uncontrolled polling.
- `useMarkNotificationRead.js`:
  - TanStack Query mutation with optimistic updates.
  - **Single Decrement Protection:** Inspects target item in cache; only decrements `unread_count` if `!targetItem.is_read`. Clicking an already-read notification leaves `unread_count` unchanged.
  - **Error Rollback:** Snapshots cache before mutation and restores exact state on failure with an error toast.
  - **Reconciliation:** Invalidates `notificationKeys.all` on settled.

### 3.3 Components (`src/features/notifications/components/`)
- `NotificationBell.jsx`:
  - Bell trigger button with accessible `aria-label`, `aria-expanded`, and `aria-haspopup`.
  - Dynamic pill badge: exact count (1 to 9), `9+` when count > 9, hidden when count is 0.
  - Popover dropdown with click-outside listener and `Escape` key dismissal.
  - Constrained scrolling container (`maxHeight: 420px`).
  - **4 Handled States:**
    1. *Loading:* Animated pulse skeleton items.
    2. *Error:* Clear alert with functional *Retry* button that triggers `refetch()`.
    3. *Empty:* Centered checkmark icon with *"You are all caught up"* and subtext.
    4. *Success:* List of `NotificationItem` components in backend-provided descending order.
  - Status footer with live sync indicator (30s polling).
- `NotificationItem.jsx`:
  - Semantic type icons:
    - `document_ready`: Soft emerald container with `bi-file-earmark-check-fill`.
    - `document_failed`: Soft red container with `bi-file-earmark-x-fill`.
  - Unread styling: Soft primary background tint with blue indicator dot (`ring-primary/20`).
  - Read styling: Clean resting background without unread dot.
  - Timestamp: Relative time formatting (`formatRelativeTime`).
  - Deep-link cue: *"Open in Documents"* with spinner feedback during in-flight resolution.

### 3.4 Deep-Link & 404 Deletion Handling
When an item is clicked:
1. If unread, triggers optimistic mark-as-read mutation.
2. If `document_id` is null, stops (no navigation).
3. If `document_id` exists:
   - Sets `isNavigating` state to prevent duplicate clicks.
   - Calls `documentService.getById(notification.document_id)`.
   - On success: closes popover and navigates to `coursePath(doc.course_id, COURSE_TAB.DOCUMENTS)`.
   - On HTTP 404: Displays toast *"The document related to this notification was deleted."*, leaves notification marked as read, and avoids navigation.
   - On other errors: Displays descriptive toast and avoids navigation.

### 3.5 Navbar Integration (`src/components/layout/Navbar.jsx`)
- Mounted `<NotificationBell />` in the authenticated navbar between the administrator badge and user profile menu.
- Preserves existing responsive layout, mobile drawer toggle, profile dropdown, and logout flow.

---

## 4. Verification & Testing Evidence

### 4.1 Automated Assertions (`scratch/verify-f4.mjs`)
- **Badge Formatting:** Verified `0 -> null`, `1-9 -> '1'-'9'`, `10+ -> '9+'`.
- **Optimistic Update Logic:** Verified unread count decrements on unread items, does not decrement twice on already-read items, and handles non-existent items without throwing.
- **Rollback on Error:** Verified cache snapshot restoration on simulated network failure.
- **Deep-Link Navigation:** Verified correct course document path construction.
- **404 Deletion Handling:** Verified 404 status generates toast and skips navigation.
- **Result:** `All Stage F4 notification unit tests PASSED successfully!`

### 4.2 Linter Audit
- Ran `npx oxlint src/features/notifications src/components/layout/Navbar.jsx`:
  ```text
  Found 0 warnings and 0 errors.
  Finished in 142ms on 7 files with 104 rules using 8 threads.
  ```

### 4.3 Production Build
- Ran `npm run build`:
  ```text
  ✓ 809 modules transformed.
  ✓ built in 6.25s
  ```

---

## 5. Deliverables Summary

| File | Change Type | Purpose |
|---|---|---|
| `src/features/notifications/services/notification.service.js` | Created | Notification API service (list & markRead) |
| `src/features/notifications/hooks/notificationKeys.js` | Created | Query key factory |
| `src/features/notifications/hooks/useNotifications.js` | Created | Polling query hook (30s interval, visible tab only) |
| `src/features/notifications/hooks/useMarkNotificationRead.js` | Created | Mutation hook with optimistic update and rollback |
| `src/features/notifications/components/NotificationBell.jsx` | Created | Bell dropdown component with 4 UI states |
| `src/features/notifications/components/NotificationItem.jsx` | Created | Notification row with status icons and deep-link click |
| `src/components/layout/Navbar.jsx` | Modified | Mounted NotificationBell for authenticated users |
| `docs/04-stage-map.md` | Modified | Marked Stage F4 as completed (`[x]`) |
| `docs/08-implementation-roadmap.md` | Modified | Marked Stage F4 as `[COMPLETED]` |
| `docs/05-progress-log.md` | Modified | Appended Stage F4 implementation and verification entry |
| `docs/reports/stage-F4-implementation-report.md` | Created | Comprehensive Stage F4 implementation report |
| `docs/prompts/stage-F4-prompt.md` | Created | Preserved Stage F4 prompt |
