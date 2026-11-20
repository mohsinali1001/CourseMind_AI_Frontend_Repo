# Frontend Audit (written in Stage 0)

> Source of truth for later sessions. Read this instead of re-reading all src files.
> Verified against code on 2026-11-20. Update when files change.

---

## 1. `src` folder tree (two levels under `features`)

```
src/
  app/
    App.jsx               – Root; wraps providers + RouterProvider
    FoundationCheck.jsx   – Dev-only design token check page (/__foundation, DEV only)
    providers.jsx         – QueryClientProvider + AuthProvider + Toaster
    RouteError.jsx        – React Router error boundary UI
    router.jsx            – All routes (lazy, createBrowserRouter)
  assets/
    fonts/                – empty (.gitkeep)
    icons/                – empty (.gitkeep)
    images/               – emblem.png, logo-full.png
    LoadingAnimation/     – coursemind-preloader.svg
    hero.png, vite.svg, emblem.png (root level duplicate)
  components/
    layout/
      AuthLayout.jsx      – Centered card wrapper for auth pages
      GuestRoute.jsx      – Redirects authenticated users to home
      MainLayout.jsx      – App shell: sidebar + navbar + main content
      Navbar.jsx          – Top navigation bar
      ProtectedRoute.jsx  – Requires auth; optional roles prop
      Sidebar.jsx         – Collapsible sidebar with coming-soon handling
    shared/
      BrandLogo.jsx       – Logo image, links to a route, variant full|emblem
      ConfirmDialog.jsx   – Destructive-action modal; uses Modal + Button
      EmptyState.jsx      – Centered icon + heading + description + action button
      ErrorState.jsx      – Error card with optional retry; uses react-bootstrap Button (not custom Button)
      FullPageLoader.jsx  – Fixed overlay; SVG preloader, static emblem for reduced-motion
      PageHeader.jsx      – Breadcrumb + h1 + actions row
      Pagination.jsx      – Shows up to 5 pages; prev/next; aria-label; uses totalPages/total/limit/hasNext/hasPrev
    ui/
      Badge.jsx           – `badge-soft-{variant}` or `bg-{variant}`; pill/rounded; icon slot
      Button.jsx          – Variants: gradient | primary | white | ghost | danger | outline-primary; isLoading; leftIcon/rightIcon; forwardRef
      Card.jsx            – Card + Card.Header + Card.Body + Card.Footer; interactive prop for hover shadow
      Input.jsx           – Label + leftIcon + rightElement + error + helperText; aria-invalid; forwardRef
      Loader.jsx          – Bootstrap spinner; size sm|md|lg; centered prop; aria-live polite
      Modal.jsx           – Wraps react-bootstrap Modal; title/subtitle/footer props
      PasswordInput.jsx   – Wraps Input; show/hide password toggle button
  constants/
    navigation.js         – NAVIGATION_ITEMS, NAVIGATION_STATUS, getNavigationGroups(role)
    roles.js              – ROLES enum
    routes.js             – ROUTES freeze; courseDetailPath(id); getHomeRoute(role)
  features/
    admin/                – Built: AdminDashboardPage, AdminUsersPage, AdminCoursesPage
      components/         – AdminStatCards, CoursesTable, RecentUsersCard, UsersTable
      hooks/              – useAdminCourses, useAdminStats, useAdminUsers, usePlatformHealth
      pages/              – AdminCoursesPage, AdminDashboardPage, AdminUsersPage
      services/           – admin.service.js
    ai-assistant/         – EMPTY (all sub-dirs have .gitkeep only)
    analytics/            – EMPTY
    auth/                 – Built
      components/         – AuthShowcase, LoginForm, PasswordStrength, RegisterForm, UserProfileModal
      hooks/              – useAuth, useLogin, useLogout, useRegister, useUpdateProfile
      pages/              – LoginPage.jsx, RegisterPage.jsx
      services/           – auth.service.js
      ⚠ DUPLICATE: LoginPage.jsx and RegisterPage.jsx also exist at features/auth/ root level (not in pages/)
        These root-level files are NOT imported anywhere (router imports from .../pages/).
        Dead code – can be deleted later but do not delete now.
    courses/              – Partly built
      components/         – CourseCard, CourseDashboardHeader, CourseFeatureCard,
                            CourseFeatureNavigation, CourseFormModal, CourseListSkeleton,
                            CourseOverview, CourseRow, CourseToolbar, FeatureComingSoon,
                            StudyMaterialsSection
      hooks/              – useCourse.js, useCourseMutations.js, useCourses.js,
                            useCreateCourse.js, useDeleteCourse.js, useUpdateCourse.js
                            ⚠ Duplicate hooks: useCreateCourse/useDeleteCourse/useUpdateCourse
                              exist both as standalone files AND inside useCourseMutations.js.
                              Router imports from useCourseMutations. Standalone files are dead code.
      pages/              – CourseDetailPage.jsx, MyCoursesPage.jsx
      services/           – course.service.js
      schemas.js          – courseFormSchema (Zod) – MISSING exam_date field (see below)
    dashboard/            – Partly built (DashboardPage exists, hooks/services empty)
      components/         – RoadmapBanner, StatCards, WelcomeHeader
    documents/            – EMPTY
    errors/               – errors/pages/NotFoundPage.jsx exists; hooks/services/components empty
    landing/              – Built (LandingPage + 8 components)
    past-papers/          – EMPTY
    practice/             – EMPTY
    syllabus/             – EMPTY
  hooks/
    auth-context.js       – React context for auth state
    useAuth.js            – Global useAuth (re-exports from context)
    useDebounce.js        – useDebounce(value, delay)
  services/
    apiClient.js          – Axios; baseURL=VITE_API_URL; 20 s timeout; Bearer token interceptor;
                            single-flight refresh; expireSession on 401 refresh failure;
                            unwrap(res) and unwrapList(res) helpers
    queryClient.js        – staleTime 60 s, gcTime 5 min, retry: false for 4xx, 2 retries for 5xx/network
    tokenStorage.js       – localStorage token helpers
  styles/
    _auth.scss            – Auth page layout
    _base.scss            – CSS variables (:root), body smoothing, h1-h6 tracking, focus-visible, reduced-motion
    _components.scss      – Buttons (gradient, white, ghost), text-gradient, label-sm, card, card-interactive,
                            badge-soft-* (primary, success, warning, danger, violet, pink, neutral),
                            icon-tile, avatar, fullpage-loader, error-state
    _landing.scss         – Landing page layout
    _layout.scss          – App shell, sidebar (collapsed/expanded), navbar, main content, course tabs
    _variables.scss       – Bootstrap overrides: brand palette, type, shape, elevation, forms, buttons,
                            cards, modals, dropdowns, tables, badges
    main.scss             – Import order: Bootstrap functions → _variables → Bootstrap vars/maps/mixins/utilities
                            → Bootstrap components → _base → _components → _layout → _auth → _landing
  utils/
    formatDate.js         – Date formatting helpers
    getErrorMessage.js    – getErrorMessage(error, fallback), getErrorCode(error), getFieldErrors(error)
    getInitials.js        – getInitials(name)
```

---

## 2. Routes (router.jsx)

| Path | Component | Guard |
|---|---|---|
| `/` | LandingPage | none |
| `/login` | auth/pages/LoginPage | GuestRoute |
| `/register` | auth/pages/RegisterPage | GuestRoute |
| `/dashboard` | dashboard/pages/DashboardPage | ProtectedRoute + MainLayout |
| `/courses` | courses/pages/MyCoursesPage | ProtectedRoute + MainLayout |
| `/courses/:courseId` | courses/pages/CourseDetailPage | ProtectedRoute + MainLayout |
| `/admin` | admin/pages/AdminDashboardPage | ProtectedRoute + admin role |
| `/admin/users` | admin/pages/AdminUsersPage | ProtectedRoute + admin role |
| `/admin/courses` | admin/pages/AdminCoursesPage | ProtectedRoute + admin role |
| `/__foundation` | FoundationCheck | DEV only, no guard |
| `*` | errors/pages/NotFoundPage | none |

**Lazy loading**: every route uses the `page()` helper which calls `import()` dynamically;  
`{ Component: module.default }` returned — React Router lazy format.  
No nested routes yet under `/courses/:courseId` (Stage 1 will add them).

---

## 3. `services/apiClient.js`

- Base URL: `VITE_API_URL` env var (throws at startup if missing)
- Timeout: `20_000` ms (20 s) for all calls including refresh
- Auth: request interceptor adds `Authorization: Bearer <token>` if not already set
- Refresh: single-flight (`refreshPromise`) — multiple concurrent 401s share one refresh call
- Retry logic: if 401 and not already retried and refresh token exists → refreshSession()
  - Checks whether another request already refreshed (compares sent vs current token)
  - Refresh 401 → `expireSession()` (clears tokens, calls sessionExpiredHandler)
  - Non-401 refresh error → re-throws (keeps session, may be network issue)
- Helpers: `unwrap(res) = res.data.data`; `unwrapList(res) = { items: res.data.data, meta: res.data.meta }`

---

## 4. `services/queryClient.js`

| Setting | Value |
|---|---|
| staleTime | 60,000 ms |
| gcTime | 300,000 ms (5 min) |
| retry | false for status < 500; max 2 retries for 5xx/network |
| refetchOnWindowFocus | false |
| mutations.retry | false |

---

## 5. `utils/getErrorMessage.js`

**What it handles:**
- `error.response.data.error.message` → returns that string
- `error.code === 'ECONNABORTED'` or `'ETIMEDOUT'` → timeout message
- `error.request && !error.response` → network down message
- Else → fallback (default: "Something went wrong. Please try again.")

**What it also exports (not contract):**
- `getErrorCode(error)` → `error.response.data.error.code ?? null`
- `getFieldErrors(error)` → `{ [field]: message }` from `error.response.data.error.details[]`

**Gap:** `request_id` is not extracted by any helper. Later stages that show it must access `error?.response?.data?.error?.request_id` directly.

---

## 6. Shared components reference

| Component | Location | Key props | Purpose |
|---|---|---|---|
| Badge | ui/Badge.jsx | variant, soft=true, pill=true, icon, className | Soft or solid badge pill |
| Button | ui/Button.jsx | variant, size, isLoading, loadingText, leftIcon, rightIcon | Main button primitive; forwardRef |
| Card | ui/Card.jsx | interactive, borderless + Card.Header/Body/Footer | White card with optional hover shadow |
| Input | ui/Input.jsx | label, error, helperText, leftIcon, rightElement, required | Accessible input with validation states |
| Loader | ui/Loader.jsx | size (sm/md/lg), variant, text, centered | Bootstrap spinner with aria-live |
| Modal | ui/Modal.jsx | show, onHide, title, subtitle, footer, size, centered | Accessible modal wrapper |
| PasswordInput | ui/PasswordInput.jsx | id, ...Input props | Password field with show/hide toggle |
| BrandLogo | shared/BrandLogo.jsx | variant (full/emblem), height, to | Logo linked to route |
| ConfirmDialog | shared/ConfirmDialog.jsx | show, onHide, onConfirm, title, message, itemTitle, confirmText, confirmVariant, isLoading | Destructive confirm modal |
| EmptyState | shared/EmptyState.jsx | icon, iconVariant, title, description, action OR actionLabel+onAction+actionIcon | Empty list state |
| ErrorState | shared/ErrorState.jsx | title, message, onRetry, retryLabel, fullPage | Error display; uses react-bootstrap Button (not custom Button) |
| FullPageLoader | shared/FullPageLoader.jsx | label | Fixed overlay loader |
| PageHeader | shared/PageHeader.jsx | title, description, breadcrumbs[], actions | Page heading with breadcrumb |
| Pagination | shared/Pagination.jsx | page, totalPages, total, limit, hasNext, hasPrev, onPageChange | Paginator; hides if totalPages≤1 and total≤limit |

---

## 7. Courses feature detail

**Query key factory** (`useCourses.js`):
```js
COURSE_QUERY_KEYS = {
  all:    ['courses'],
  list:   (params) => ['courses', 'list', params],
  detail: (id)     => ['courses', 'detail', id],
}
```

**Hook files:**
- `useCourses(params)` – paginated list query with `keepPreviousData`
- `useCourse(id)` – single course query
- `useCourseMutations.js` – exports `useUpdateCourse` and `useDeleteCourse`
- `useCreateCourse.js`, `useUpdateCourse.js`, `useDeleteCourse.js` – standalone files, dead code (not imported by router/pages)

**Form schema** (`schemas.js`): title, course_code, semester, description — **`exam_date` is MISSING** from both schema and `sanitizeCoursePayload`. Backend supports it. This is gap G8; Stage 1 must add it.

**CourseDetailPage tabs**: overview, materials, assistant, topics, past-papers, practice — all using state, no nested routes. Coming Soon modal (`FeatureComingSoon`) handles locked features with descriptive roadmap text.

---

## 8. Sidebar and navigation

**Study tool links** (AI Assistant, Syllabus, Past Papers, Practice Questions, Settings) all have `status: NAVIGATION_STATUS.COMING_SOON`. Clicking them fires a toast "X is scheduled for an upcoming week!" — they do **not** navigate anywhere.

**Paths** in `navigation.js`: `/ai-assistant`, `/syllabus`, `/past-papers`, `/practice`, `/settings` — these are global, not course-scoped. Gap G9 applies: once these features are built they must become course-scoped paths or use a course picker.

---

## 9. SCSS partials

| File | Covers |
|---|---|
| `_variables.scss` | Bootstrap overrides: brand palette, typography, radii, shadows, forms, buttons, cards, modals, dropdowns, tables, badges |
| `_base.scss` | CSS custom properties, body smoothing, heading tracking, focus-visible, reduced-motion |
| `_components.scss` | btn-gradient, btn-white, btn-ghost, text-gradient, label-sm, card, card-interactive, badge-soft-* (7 variants), icon-tile, avatar, fullpage-loader, error-state |
| `_layout.scss` | app-shell, app-sidebar (collapsed), navbar, main content, course tabs, course dashboard, responsive |
| `_auth.scss` | Auth page layout, auth card, auth showcase panel |
| `_landing.scss` | Landing hero, sections, feature cards, steps, CTA, footer |

**Missing for later stages** (added in Stage 0 as `_status.scss`): semantic status badge variants with the exact class names `badge-soft-info`, AI highlight chip `.cm-ai-chip`, citation pill `.cm-citation-pill`, gradient hairline panel `.cm-ai-panel`, skeleton shimmer `.cm-skeleton`.

---

## 10. Surprising finds / dead code

1. **Duplicate auth pages**: `src/features/auth/LoginPage.jsx` and `RegisterPage.jsx` exist at the feature root AND inside `features/auth/pages/`. Router imports from `pages/`. Root-level files are dead code.
2. **Duplicate course hooks**: `useCreateCourse.js`, `useUpdateCourse.js`, `useDeleteCourse.js` exist as standalone files AND inside `useCourseMutations.js`. Pages import from `useCourseMutations`. Standalone files unused.
3. **`badge-soft-info` missing**: `_components.scss` has primary/success/warning/danger/violet/pink/neutral but NOT `info`. `_status.scss` adds it.
4. **`ErrorState` uses `react-bootstrap Button`** not the custom `Button` component — not a bug, but different from the rest of the app. Note for later stages: use the custom Button if restyling.
5. **`FoundationCheck` route** (`/__foundation`) exists in DEV only — it is not removed yet ("Removed in Part D" comment). No action needed; it does not ship to production.
6. **`aiClient` timeout**: default 20 s from `AI_TIMEOUT_MS` env var (same as Axios). Backend does not give AI calls more time by default. The 03-design-guide says to give per-request 60 s to Gemini-backed calls. Confirm gap G7 applies.
