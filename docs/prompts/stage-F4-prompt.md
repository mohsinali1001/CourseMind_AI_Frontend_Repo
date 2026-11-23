# Antigravity Implementation Prompt — Stage F4: Notifications Bell

You are working on the existing **CourseMind AI** project. Implement **only Stage F4 — Notifications Bell** from the frontend implementation roadmap.

## 1. Project resources

All project resources are available in the workspace:

- Frontend repository
- Backend repository
- AI services repository
- Database schema SQL
- `DESIGN.md`
- Frontend implementation roadmap
- Implemented features report
- Stage map and progress log

I will also provide the **Google Stitch UI reference ZIP for Stage F4**. Inspect it before implementing the interface.

Treat the Stitch design as the visual reference while preserving the existing application's design system and component conventions.

## 2. Mandatory rules

Before coding, read:

1. `docs/00-rules.md`
2. Stage F4 in `docs/08-implementation-roadmap.md`
3. The existing notification-related backend contract
4. The current frontend navbar, API service patterns, query hooks, toast utilities, and routing conventions

**Backend and AI services are read-only.**

- Do not modify backend code.
- Do not modify AI service code.
- Do not modify SQL or database schema.
- Do not add or modify backend endpoints.
- Do not introduce mock notifications or hardcoded API responses.
- Do not install new packages without explicit permission.
- Do not refactor unrelated features.
- Do not change existing authentication or navbar behaviour unnecessarily.

Only modify frontend files required for F4.

If the actual backend contract differs from the roadmap, stop and report the discrepancy instead of changing the backend or guessing.

## 3. Stage F4 objective

The AI processing worker creates notifications when a document becomes ready or fails.

The frontend currently has no notification interface.

Implement a notification bell in the authenticated application navbar that allows users to:

- View their latest notifications.
- See the total unread notification count.
- Identify successful and failed document processing.
- Mark individual notifications as read.
- Open the related document's course workspace.

## 4. Backend API contract

First inspect:

`backend/src/modules/notifications/notification.service.js`

Confirm the response structure and follow the existing backend response envelope conventions.

The service returns:

- `notifications`: latest notification records.
- `unread_count`: total unread notifications, including notifications outside the requested list limit.

Available endpoints:

### GET `/notifications?limit=`

- `limit` must be between 1 and 100.
- Default limit is 30.
- Returns the latest notifications and total unread count.

### PATCH `/notifications/:id/read`

Marks one notification as read.

Each notification contains:

- `id`
- `document_id`
- `notification_type`
- `title`
- `message`
- `is_read`
- `read_at`
- `metadata`
- `created_at`

Supported notification types:

- `document_ready`
- `document_failed`

Important constraints:

- There is no mark-all-read endpoint.
- Do not implement a mark-all-read action.
- Do not invent additional notification types or fields.
- `metadata` contains only `document_id`; do not assume it contains `course_id`.

## 5. Files to create

Create the following files using the existing frontend architecture:

```text
src/features/notifications/
├── services/
│   └── notification.service.js
├── hooks/
│   ├── notificationKeys.js
│   ├── useNotifications.js
│   └── useMarkNotificationRead.js
└── components/
    ├── NotificationBell.jsx
    └── NotificationItem.jsx
```

Modify:

```text
src/components/layout/Navbar.jsx
```

Do not create unnecessary folders, utilities, or duplicate shared components.

## 6. Notification service

Implement the service using the existing API client and error-handling conventions.

Required methods:

- Fetch notifications with a configurable limit.
- Mark an individual notification as read.

Do not use direct `fetch()` or create a second API client.

Follow the existing service conventions for:

- API URL construction
- Authentication
- Response parsing
- Error handling

## 7. Query keys and hooks

### `notificationKeys.js`

Create a query-key factory following the existing TanStack Query conventions.

Keep notification query keys centralized.

### `useNotifications.js`

Requirements:

- Fetch the latest 30 notifications by default.
- Use the service layer.
- Refetch automatically every 30 seconds.
- Set `refetchIntervalInBackground: false`.
- Poll only while the browser tab is visible.
- Follow the existing polling conventions in `src/services/polling.js` if appropriate.
- Ensure errors do not create uncontrolled repeated polling.

### `useMarkNotificationRead.js`

Requirements:

- Mark an individual notification as read.
- Use TanStack Query mutation conventions.
- Implement an optimistic update.
- Update the notification's `is_read` state immediately.
- Decrease the unread count immediately when the item was previously unread.
- Do not decrease the count again if the item was already read.
- Roll back the optimistic update if the request fails.
- Invalidate or reconcile the notification query after the mutation settles.

Avoid stale cache updates and duplicate unread-count reductions.

## 8. Notification bell UI

Implement `NotificationBell.jsx`.

Place the bell in the authenticated navbar, near the existing user profile menu.

Requirements:

- Use the existing Bootstrap Icons and styling conventions.
- Display an unread badge.
- Show the exact unread count up to 9.
- Display `9+` when the unread count is greater than nine.
- Hide the badge when unread count is zero.
- Provide an accessible label for the button.
- Support opening and closing the notification dropdown.
- Close the dropdown when the user clicks outside it.
- Keep the existing navbar responsive.

The dropdown should have:

- A clear Notifications heading.
- A visually readable notification list.
- Appropriate spacing and hierarchy.
- A constrained height with internal scrolling when necessary.

Do not redesign the entire navbar.

## 9. Notification item UI

Implement `NotificationItem.jsx`.

Each item should display:

- Notification icon based on its type.
- Notification title.
- Notification message.
- Relative creation time.
- Unread indicator.

Visual behaviour:

### `document_ready`

Use a suitable success/document icon.

### `document_failed`

Use a suitable error/warning/document icon.

### Unread notification

Show a visible unread dot and appropriate background or text treatment.

### Read notification

Use the normal read-state styling without the unread dot.

Use the existing project's date/time utilities if available. Do not install another date library.

Keep the layout compact and readable.

## 10. Clicking a notification

This behaviour is important.

When a user clicks a notification:

1. If it is unread, mark it as read.
2. If `document_id` is null, only mark it as read and do not navigate.
3. If `document_id` exists, request the document using the existing document service or an appropriately implemented service method:
   `GET /documents/:id`
4. Read the document's `course_id` from the actual API response.
5. Navigate to:

   `coursePath(courseId, COURSE_TAB.DOCUMENTS)`

Import the existing routing helpers:

- `coursePath`
- `COURSE_TAB`

Do not construct course URLs manually.

### Deleted document handling

If the document request returns HTTP 404:

- Show a toast explaining that the document was deleted.
- Keep the notification marked as read.
- Do not navigate.

For other errors:

- Show an appropriate error toast.
- Do not navigate using an unknown or guessed course ID.
- Ensure the notification read state remains consistent with the actual mutation result.

Do not assume `metadata` contains `course_id`. It contains only `document_id`.

Prevent duplicate navigation or duplicate mark-read requests caused by repeated clicks.

## 11. Required UI states

The dropdown must handle all four states:

### Loading

Show a small skeleton matching the notification item layout.

### Error

Show a concise error message and a Retry action.

Retry must actually refetch the notifications.

### Empty

Display:

**You are all caught up**

Use a simple, appropriate empty-state icon or illustration consistent with the application.

### Success

Display the latest notifications in descending creation order, using the order returned by the backend unless existing API conventions require otherwise.

Do not show fake notification entries.

## 12. Navbar integration

Modify only the necessary parts of:

`src/components/layout/Navbar.jsx`

Requirements:

- Render the new `NotificationBell` for authenticated application users.
- Position it appropriately near the profile menu.
- Preserve the existing mobile navigation, profile dropdown, avatar, role indicator, and logout behaviour.
- Avoid introducing conflicting dropdown states.
- Ensure the notification dropdown works independently of the profile dropdown.

## 13. Design requirements

Use the supplied Stage F4 Stitch ZIP as the primary visual reference.

Also follow:

- `DESIGN.md`
- Existing design tokens and CSS conventions
- Existing spacing, typography, border, shadow, and icon styles

The result should look like a natural part of CourseMind AI, not a separately designed widget.

Do not introduce excessive gradients, glassmorphism, or unnecessary animation.

## 14. Acceptance criteria

The implementation is complete only when all of the following are verified:

- [ ] Notification bell appears in the authenticated navbar.
- [ ] Unread badge displays the correct count.
- [ ] Counts above nine display as `9+`.
- [ ] Zero unread notifications hides the badge.
- [ ] Dropdown opens and closes correctly.
- [ ] Clicking outside closes the dropdown.
- [ ] Ready and failed notifications use different icons.
- [ ] Unread and read states are visually distinguishable.
- [ ] Relative timestamps display correctly.
- [ ] Loading skeleton works.
- [ ] Error state includes a working Retry action.
- [ ] Empty state displays `You are all caught up`.
- [ ] Notifications refresh every 30 seconds while the tab is visible.
- [ ] Background-tab polling is disabled.
- [ ] Clicking an unread notification optimistically updates its read state and unread count.
- [ ] Failed mutations roll back optimistic changes.
- [ ] Clicking a notification with a document ID retrieves the document and navigates to the correct course's Documents tab.
- [ ] A deleted document produces a toast and does not break the notification dropdown.
- [ ] A notification with a null document ID is simply marked as read.
- [ ] No mark-all-read feature is added.
- [ ] Existing navbar functionality remains intact.
- [ ] No backend, AI service, or SQL files are modified.

## 15. Testing and verification

After implementation:

1. Inspect the complete Git diff.
2. Check every API request against the actual backend contract.
3. Test loading, error, empty, read, and unread states.
4. Verify the unread count does not decrease twice.
5. Verify rollback after a failed mark-read request.
6. Verify document navigation using the actual document response structure.
7. Verify the 404 deleted-document case.
8. Verify polling behaviour and background-tab behaviour.
9. Run the available frontend lint and build commands.
10. Fix errors introduced by this stage.

Do not claim a test passed unless you actually ran it.

## 16. Documentation updates

After successful implementation, update the existing project documentation:

### `docs/04-stage-map.md`

Mark **F4 — Notifications bell** as done only after all acceptance criteria are verified.

### `docs/05-progress-log.md`

Append a Stage F4 entry using the existing progress-log format.

Include:

- Implemented functionality.
- Files created.
- Files modified.
- Tests performed.
- Build/lint results.
- Known limitations, if any.

### `docs/08-implementation-roadmap.md`

Update only the F4 status if the existing roadmap convention requires status updates. Do not rewrite or remove roadmap details.

Preserve all previous stage records. Do not mark F5 or later stages as started or completed.

## 17. Final response required

When finished, provide:

1. Stage F4 implementation summary.
2. All files created.
3. All files modified.
4. API contract findings, including the actual response wrapper.
5. Explanation of optimistic updates and rollback.
6. Explanation of document deep-link behaviour.
7. Tests actually performed and their results.
8. Build and lint results.
9. Any unresolved issues.
10. Confirmation that backend, AI services, and SQL were not modified.
11. Updated Markdown documentation.

Do not begin Stage F5.

**Scope restriction: Implement Stage F4 only.**
