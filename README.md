# CourseMind AI — Frontend

CourseMind AI is an AI-assisted exam-preparation platform for university students. The frontend is a React single-page application (SPA) built with Vite. It provides the student and administrator interfaces for managing courses, organizing learning material, preparing for exams, practising questions, reviewing learning insights, and using AI-powered study tools.

This README documents the frontend repository as inspected from its source code and configuration. It focuses on the implemented frontend architecture and its integration contract with the CourseMind AI backend.

---

## Table of Contents

1. [Frontend Responsibilities](#1-frontend-responsibilities)
2. [Technology Stack](#2-technology-stack)
3. [Architecture Overview](#3-architecture-overview)
4. [Project Structure](#4-project-structure)
5. [Application Startup and Initialization](#5-application-startup-and-initialization)
6. [Feature Modules](#6-feature-modules)
7. [Routing and Access Control](#7-routing-and-access-control)
8. [Authentication and Session Management](#8-authentication-and-session-management)
9. [API Integration](#9-api-integration)
10. [Server State and Data Fetching](#10-server-state-and-data-fetching)
11. [Forms and Validation](#11-forms-and-validation)
12. [UI Components and Styling](#12-ui-components-and-styling)
13. [Environment Configuration](#13-environment-configuration)
14. [Prerequisites](#14-prerequisites)
15. [Installation and Local Setup](#15-installation-and-local-setup)
16. [Available NPM Scripts](#16-available-npm-scripts)
17. [Production Build and Preview](#17-production-build-and-preview)
18. [How the Frontend Works with the Other Services](#18-how-the-frontend-works-with-the-other-services)
19. [Error Handling and User Feedback](#19-error-handling-and-user-feedback)
20. [Troubleshooting](#20-troubleshooting)
21. [Development Notes](#21-development-notes)

---

## 1. Frontend Responsibilities

The frontend is the user-facing layer of CourseMind AI. It is responsible for:

- Rendering the public landing page and authenticated application.
- Providing registration, login, logout, password recovery, and profile-related interfaces.
- Allowing students to create and manage courses.
- Providing a course workspace with separate study modules.
- Uploading and displaying course documents.
- Displaying syllabus topics and past-paper questions.
- Providing AI chat, practice, quiz-duel, study-plan, and learning-insight interfaces.
- Displaying notifications and AI quota information where supported by the backend.
- Providing role-restricted administrator pages.
- Communicating with the Node.js/Express backend through HTTP APIs.

The frontend does **not** directly connect to the Python AI service in the inspected implementation. Its API client is configured with the backend API base URL. AI-related operations are exposed to the frontend through backend API routes.

## 2. Technology Stack

The dependencies below are taken from the repository's `package.json`.

| Technology | Version range in `package.json` | Purpose |
|---|---:|---|
| React | `^19.3.1` | Component-based UI library |
| React DOM | `^19.3.1` | Mounts the React application in the browser |
| Vite | `^8.3.6` | Development server and production build tool |
| `@vitejs/plugin-react` | `^6.1.2` | React integration for Vite |
| React Router DOM | `^7.18.5` | Client-side routing and nested route layouts |
| TanStack Query | `^5.107.1` | Server-state fetching, caching, and mutations |
| Axios | `^1.21.1` | HTTP requests to the backend |
| Bootstrap | `^5.3.9` | Responsive layout and base UI styling |
| React Bootstrap | `^2.10.10` | React components built around Bootstrap |
| Bootstrap Icons | `^1.13.2` | Icon font used throughout the interface |
| Sass | `^1.108.2` | SCSS compilation and styling organization |
| React Hook Form | `^7.92.0` | Form state and submission handling |
| Zod | `^4.6.7` | Runtime schema validation |
| `@hookform/resolvers` | `^7.0.6` | Connects Zod schemas to React Hook Form |
| React Hot Toast | `^2.6.1` | Toast notifications |
| Plus Jakarta Sans | `^5.3.0` | Application typography |
| Oxlint | `^1.90.0` | JavaScript/JSX linting |
| TanStack React Query Devtools | `^5.107.1` | Development-time query inspection |

### Main architectural choices

- **React + Vite:** the application is a JavaScript SPA, not a server-rendered React application.
- **React Router:** controls public, authenticated, student, and administrator navigation.
- **TanStack Query:** manages data fetched from the backend, including caching and mutation state.
- **Axios:** centralizes HTTP configuration and authentication-token handling.
- **React Hook Form + Zod:** handles forms and client-side validation.
- **Bootstrap + SCSS:** provides the UI foundation and project-specific styling.

## 3. Architecture Overview

The frontend uses a feature-oriented structure. Application-wide concerns are kept in shared folders, while each product area is organized under `src/features`.

```mermaid
flowchart TD
    Browser[Browser]
    Entry[src/main.jsx]
    App[src/app/App.jsx]
    Providers[App Providers]
    Router[React Router]
    Layout[Application Layouts]
    Features[Feature Pages and Components]
    Hooks[Feature Hooks]
    Services[Feature API Services]
    API[Central Axios API Client]
    Backend[Node.js / Express Backend]

    Browser --> Entry
    Entry --> App
    App --> Providers
    Providers --> Router
    Router --> Layout
    Layout --> Features
    Features --> Hooks
    Hooks --> Services
    Services --> API
    API --> Backend
```

### Architectural layers

| Layer | Location | Responsibility |
|---|---|---|
| Entry point | `src/main.jsx` | Loads fonts and global styles, then mounts React |
| Application shell | `src/app/` | Providers, router, root layout, global error handling |
| Routes and layouts | `src/app/router.jsx`, `src/components/layout/` | Route definitions, navigation shell, route guards |
| Features | `src/features/` | Product-specific pages, components, hooks, schemas, and API services |
| Shared components | `src/components/` | Reusable layout, UI, and shared application components |
| Context | `src/contexts/` | Global authentication state |
| Hooks | `src/hooks/` | Shared hooks, including access to authentication context |
| API infrastructure | `src/services/` | Axios client, token storage, query client, and shared API behavior |
| Constants | `src/constants/` | Route names, roles, tab definitions, and storage keys |
| Styling | `src/styles/` | Bootstrap customization and CourseMind SCSS |
| Static assets | `src/assets/`, `public/` | Images, logos, fonts placeholders, icons, and favicon assets |

## 4. Project Structure

The following is a representative structure of the inspected repository. It shows the main application files and the feature organization without listing every individual component.

```text
frontend/
├── public/
│   ├── favicon.ico
│   ├── favicon-*.png
│   ├── favicon.svg
│   ├── icons.svg
│   └── site.webmanifest
│
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── RootLayout.jsx
│   │   ├── RouteError.jsx
│   │   ├── providers.jsx
│   │   └── router.jsx
│   │
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   ├── fonts/
│   │   └── LoadingAnimation/
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── shared/
│   │   └── ui/
│   │
│   ├── constants/
│   ├── contexts/
│   ├── hooks/
│   ├── services/
│   │
│   ├── features/
│   │   ├── admin/
│   │   ├── ai-assistant/
│   │   ├── analytics/
│   │   ├── auth/
│   │   ├── courses/
│   │   ├── dashboard/
│   │   ├── documents/
│   │   ├── errors/
│   │   ├── landing/
│   │   ├── ml/
│   │   ├── notifications/
│   │   ├── past-papers/
│   │   ├── practice/
│   │   ├── quiz-duel/
│   │   ├── study-plan/
│   │   └── syllabus/
│   │
│   ├── styles/
│   │   ├── main.scss
│   │   ├── _variables.scss
│   │   ├── _base.scss
│   │   ├── _components.scss
│   │   ├── _layout.scss
│   │   └── feature-specific SCSS partials
│   │
│   └── main.jsx
│
├── docs/
├── package.json
├── package-lock.json
├── vite.config.js
├── jsconfig.json
├── .env.example
├── .oxlintrc.json
└── index.html
```

### Important root files

| File | Purpose |
|---|---|
| `package.json` | Declares dependencies and NPM scripts |
| `package-lock.json` | Locks the dependency tree for reproducible installation |
| `vite.config.js` | Configures React plugin, `@` alias, SCSS options, and development server |
| `jsconfig.json` | Configures the `@/*` path alias for editor/JavaScript tooling |
| `.env.example` | Documents the frontend API URL variable |
| `.oxlintrc.json` | Oxlint configuration |
| `index.html` | HTML document, metadata, favicon references, and initial boot preloader |
| `docs/` | Project map, API contract, design guidance, stage notes, and implementation records |

### Feature folder convention

Feature folders generally group code by product capability. Depending on the feature, they contain:

```text
features/<feature-name>/
├── components/    # Feature-specific presentational components
├── hooks/         # TanStack Query hooks and feature behavior
├── pages/         # Route-level screens
├── services/      # Feature-specific API calls
├── schemas.js     # Zod validation schemas, where needed
├── constants.js   # Feature-specific constants, where needed
└── utils/         # Feature-specific helpers, where needed
```

Not every feature has every folder. Some features contain additional folders or use different filenames. The structure above describes the convention, not a requirement that every directory must exist.

## 5. Application Startup and Initialization

The frontend starts from `index.html` and `src/main.jsx`.

### Startup sequence

1. The browser loads `index.html`.
2. The HTML displays the initial CourseMind boot preloader.
3. Vite loads `src/main.jsx`.
4. `main.jsx` imports Plus Jakarta Sans font weights, Bootstrap Icons, and `src/styles/main.scss`.
5. React mounts the application into the HTML element with ID `root`.
6. `src/app/App.jsx` renders the application providers and React Router.
7. `src/app/providers.jsx` installs the TanStack Query provider and authentication provider.
8. The authentication provider checks the stored session and attempts to load the current user.
9. `BootPreloaderController` waits for authentication hydration and the minimum preloader duration before removing the boot preloader.
10. React Router renders the matching route.

### Main initialization files

- `src/main.jsx`: imports global assets/styles and mounts React using `createRoot`.
- `src/app/App.jsx`: wraps the router in providers and controls the boot preloader.
- `src/app/providers.jsx`: registers `QueryClientProvider`, `AuthProvider`, toast notifications, and development query tools.
- `src/app/router.jsx`: defines the route tree and lazy-loads route pages.
- `src/app/RootLayout.jsx`: handles Supabase password-recovery hash fragments opened on an incorrect route and redirects to the forgot-password page with a notification.

## 6. Feature Modules

The following modules are present in the inspected frontend source. The descriptions summarize the frontend responsibilities and visible implementation areas.

### 6.1 Landing page

**Location:** `src/features/landing/`

The public landing page introduces CourseMind AI and explains the product to visitors.

Visible component areas include:

- Hero section
- Problem section
- Features section
- Steps section
- Dashboard preview
- Call-to-action section
- Landing navigation and footer

The route is `/`.

### 6.2 Authentication and account management

**Location:** `src/features/auth/`

The authentication module includes:

- User registration
- Login
- Logout
- Forgot-password request
- Password reset
- Profile update interface
- Account deletion interface
- Password-strength UI and form validation

The application-level authentication state is managed by `AuthContext`. Feature-specific API requests are grouped in `auth.service.js`.

Authentication routes include `/login`, `/register`, `/forgot-password`, and `/reset-password`.

### 6.3 Dashboard

**Location:** `src/features/dashboard/`

The dashboard is the main student landing area after authentication.

Its component structure includes:

- Welcome header
- Statistics cards
- Upcoming exams
- Recent-course shelf
- Dashboard AI advisor
- Course tools guide

The dashboard route is `/dashboard`.

### 6.4 Courses and course workspace

**Location:** `src/features/courses/`

The courses module provides the course list and course-specific workspace.

The source includes:

- Course list page
- Course search and toolbar
- Course cards and rows
- Create/edit course form modal
- Delete-course behavior through feature hooks
- Course overview
- Course workspace header and tabs
- Course dashboard statistics
- Exam countdown and progress components

The course workspace is organized around a course ID. Its nested tabs provide access to documents, syllabus, past papers, AI chat, practice, quiz duel, insights, and study plan.

### 6.5 Documents

**Location:** `src/features/documents/`

The documents module provides the interface for course document management.

Its components include:

- Document upload modal
- Document table and rows
- Document filters
- Document status badges
- Document statistics
- Extraction retry dialog
- Loading/skeleton state

Feature services and hooks handle document API calls, listing, counts, statistics, ready-document queries, mutations, and retry operations.

The frontend supports document types represented in the project contract, including syllabus, lecture material, and past paper documents. The backend is responsible for processing the uploaded document.

### 6.6 Syllabus

**Location:** `src/features/syllabus/`

The syllabus module provides the interface for organizing course topics and learning paths.

The module includes syllabus-related services and components for working with topic structures and learning paths. The course workspace exposes this module under the `syllabus` tab.

### 6.7 Past papers

**Location:** `src/features/past-papers/`

The past-paper module provides interfaces for managing questions extracted from or entered against past exam papers.

The source includes:

- Past-paper list and table
- Filters
- Question detail modal
- Question form modal
- Delete confirmation
- Review actions
- Topic chips and topic-mapping modal
- Frequency information and statistics

The frontend supports reviewing questions and associating questions with syllabus topics through backend APIs.

### 6.8 AI study chat

**Location:** `src/features/ai-assistant/`

The AI chat interface is course-scoped.

Its components include:

- Chat header
- Message composer
- Message list and message rendering
- Loading state
- Empty state
- Chat options
- Session list and session items
- Source cards and source list
- Evidence badge

The feature has hooks for loading sessions, loading a session's detail, and sending messages. The frontend sends chat requests to the Node backend; the backend coordinates the AI service.

### 6.9 Practice

**Location:** `src/features/practice/`

The practice module provides question-generation and practice-session interfaces.

The source includes practice components, hooks, schemas, and service code. The feature is exposed through the course workspace's `practice` route.

The frontend is responsible for presenting questions, collecting student responses, and displaying practice-related results returned by the backend.

### 6.10 Quiz Duel

**Location:** `src/features/quiz-duel/`

The quiz-duel module provides a game-style study activity. The course tab description identifies it as a Tic-Tac-Toe-style game against the AI in which a correct answer is used to claim a square.

The module has dedicated components, hooks, and a service layer.

### 6.11 Study Plan

**Location:** `src/features/study-plan/`

The study-plan module provides the interface for viewing and managing a course study plan.

The feature includes page, component, hook, and service code. The course workspace exposes it through the `study-plan` tab.

### 6.12 Analytics and topic insights

**Location:** `src/features/analytics/`

The analytics module presents course learning insights.

The source includes interfaces/components for:

- Topic insights
- Topic performance
- Priority factors and priority ordering
- Past-paper insights
- Topic coverage
- Learning gaps
- Knowledge map
- Topic evidence
- Material suggestions and linking
- Priority-weight controls

The main route-level page is `TopicInsightsPage.jsx`.

### 6.13 Machine-learning views

**Location:** `src/features/ml/`

The ML module contains views and components for model-related and learning-analysis features, including:

- AI model status and comparison
- Topic classifier
- Difficulty model
- Difficulty prediction
- Readiness
- Learning patterns
- Model metrics and history
- Training dialogs and status panels

These are frontend interfaces for operations exposed through the backend. The frontend does not itself train the models.

### 6.14 Notifications

**Location:** `src/features/notifications/`

The notifications module includes a notification bell, notification items, query hooks, and service calls. It provides the UI for loading notifications and marking an individual notification as read.

### 6.15 Administration

**Location:** `src/features/admin/`

The administrator module includes pages for:

- Admin dashboard and platform statistics
- User management
- Course management
- Processing jobs
- Model-related administration

It also includes components for user/course tables, job summaries, model panels, statistics, and suspend/restore workflows. The administrator routes are protected by the admin role guard.

### 6.16 Error pages

**Location:** `src/features/errors/`

The error feature includes the not-found page used for unmatched routes.

## 7. Routing and Access Control

Routing is configured with `createBrowserRouter` in `src/app/router.jsx`. Route-level pages are loaded lazily through dynamic imports.

### Public routes

| Route | Page |
|---|---|
| `/` | Landing page |
| `/login` | Login |
| `/register` | Registration |
| `/forgot-password` | Forgot-password request |
| `/reset-password` | Password reset |

The login and registration group is wrapped in `GuestRoute`. If an already-authenticated user opens a guest-only page, the router redirects the user to the appropriate application route.

### Authenticated student routes

| Route | Purpose |
|---|---|
| `/dashboard` | Student dashboard |
| `/courses` | Course list |
| `/courses/:courseId` | Course workspace; redirects to its overview tab |
| `/courses/:courseId/overview` | Course overview |
| `/courses/:courseId/documents` | Course documents |
| `/courses/:courseId/syllabus` | Syllabus topics |
| `/courses/:courseId/past-papers` | Past-paper questions |
| `/courses/:courseId/insights` | Topic insights |
| `/courses/:courseId/chat` | AI chat |
| `/courses/:courseId/practice` | Practice |
| `/courses/:courseId/quiz-duel` | Quiz duel |
| `/courses/:courseId/study-plan` | Study plan |

The exact tab segments are defined in `src/constants/routes.js` and `src/constants/courseTabs.js`.

### Administrator routes

| Route | Purpose |
|---|---|
| `/admin` | Admin dashboard |
| `/admin/users` | User management |
| `/admin/courses` | Course management |
| `/admin/jobs` | Processing jobs |
| `/admin/models` | Model administration |

### Route guards

- `ProtectedRoute` requires an authenticated user.
- `ProtectedRoute` can also restrict a route to specific roles.
- Student pages are nested under a user-role guard.
- Admin pages are nested under an admin-role guard.
- `GuestRoute` prevents authenticated users from remaining on login/register pages.
- `RouteError` is configured as the router-level error element.

If authentication is still loading, the guards display a full-page loader. If session verification fails because the service cannot be reached, they display an error state with a retry action.

### Lazy loading

The router imports page modules through dynamic `import()` calls. This allows route-level code to be split into separate bundles rather than loading every page component in the initial JavaScript bundle.

## 8. Authentication and Session Management

Authentication state is managed centrally through:

- `src/contexts/AuthContext.jsx`
- `src/contexts/auth-context.js`
- `src/hooks/useAuth.js`
- `src/services/tokenStorage.js`
- `src/services/apiClient.js`

### Session lifecycle

1. On application startup, `AuthProvider` checks whether a session is stored.
2. If a session exists, it calls the backend's current-user endpoint through `authService.getMe()`.
3. A successful response sets the state to authenticated and stores the user in context.
4. An invalid/unauthorized session is cleared.
5. A network or server error is represented separately from an unauthenticated state, so a temporary backend outage does not automatically discard the stored session.
6. Login/registration flows pass the returned user and session to the context.
7. Logout clears the local session and query cache immediately, then attempts the backend logout request.
8. If token renewal fails with an unauthorized response, the session is cleared and the user is asked to log in again.

### Authentication state

The context exposes:

- `status`
- `user`
- `reason`
- `isAuthenticated`
- `isAdmin`
- `signIn`
- `signOut`
- `clearSession`
- `updateUser`
- `retry`

The status can represent loading, authenticated, unauthenticated, or error.

### Token refresh

The Axios client handles `401` responses by attempting one refresh when a refresh token is available. A shared refresh promise prevents multiple simultaneous requests from starting separate refresh operations. After a successful refresh, the original request is retried with the new access token.

The frontend sends access tokens as Bearer tokens in the `Authorization` header.

## 9. API Integration

### API base URL

The API base URL is read from:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

The example value is the value in the repository's `.env.example`. The actual backend URL must match the environment in which the backend is running.

### Central API client

**File:** `src/services/apiClient.js`

The project creates a shared Axios instance with:

- `baseURL` from `VITE_API_URL`
- A default timeout of 20 seconds
- Automatic Bearer access-token attachment
- A response interceptor that reads the `x-ai-requests-remaining` response header when present
- A `401` refresh-and-retry flow
- Session expiration handling

If `VITE_API_URL` is missing, the API client throws an error during module initialization and instructs the developer to copy `.env.example` to `.env`.

### Response helpers

The API client exports two response helpers:

- `unwrap(response)`: returns `response.data.data` for the standard `{ success, data }` response envelope.
- `unwrapList(response)`: returns `{ items, meta }` using `response.data.data` and `response.data.meta`.

Feature services use these shared helpers or their own response handling to provide data to feature hooks.

### Feature service pattern

API calls are generally separated from page components:

```text
Page / Component
       |
       v
Feature Hook
       |
       v
Feature Service
       |
       v
Shared Axios API Client
       |
       v
Node.js / Express API
```

Examples of feature service files include:

- `src/features/auth/services/auth.service.js`
- `src/features/courses/services/course.service.js`
- `src/features/documents/services/document.service.js`
- `src/features/ai-assistant/services/chat.service.js`
- `src/features/practice/services/practice.service.js`
- `src/features/study-plan/services/studyPlan.service.js`
- `src/features/admin/services/admin.service.js`

### Backend response contract

The frontend project documentation describes the standard API success envelope as:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

The `meta` property is used where applicable, such as paginated responses.

The documented error envelope is:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {},
    "request_id": "request-id"
  }
}
```

The actual response for a particular endpoint should be checked against the corresponding backend implementation.

### AI requests

The frontend uses backend routes for AI-powered functionality, including chat, practice generation, study-plan operations, and other course AI tools. The browser is configured to call the Node backend through `VITE_API_URL`; the frontend does not contain a separate public AI-service base URL in the inspected environment configuration.

## 10. Server State and Data Fetching

TanStack Query is configured in `src/services/queryClient.js`.

### Query defaults

| Setting | Configured behavior |
|---|---|
| `staleTime` | 60 seconds |
| `gcTime` | 5 minutes |
| Query retries | Up to 2 retries, depending on the error |
| HTTP 4xx errors | Not retried |
| Network/5xx errors | Can be retried up to the configured limit |
| Refetch on window focus | Disabled |
| Mutation retries | Disabled |

The retry function does not retry responses with an HTTP status below 500. Requests without a response status, such as network failures, can be retried within the configured retry limit.

### Query hooks

Feature hooks wrap query and mutation operations. This keeps data-fetching logic out of most page components and provides a consistent place to manage:

- Query keys
- Loading and error states
- Mutation state
- Cache invalidation
- Refetch behavior

The project uses feature-specific query-key files in several modules, for example `documentKeys.js`, `chatKeys.js`, `pastPaperKeys.js`, and `mlKeys.js`.

### Development tools

`ReactQueryDevtools` is rendered only when `import.meta.env.DEV` is true. It can be used during local development to inspect query cache and request state.

## 11. Forms and Validation

The frontend uses:

- React Hook Form for form state and submission.
- Zod for validation schemas.
- `@hookform/resolvers` to connect Zod to React Hook Form.

Feature schemas are maintained near their corresponding feature code. Examples include authentication, courses, documents, syllabus, past papers, and AI chat schemas.

The frontend performs client-side validation to provide early feedback. The backend remains authoritative and must validate incoming data independently.

## 12. UI Components and Styling

### Shared component folders

`src/components/ui/` contains reusable foundational components, including:

- `Button`
- `Card`
- `Badge`
- `Input`
- `Loader`
- `Modal`
- `PasswordInput`

`src/components/shared/` contains application-level shared components, including:

- `ConfirmDialog`
- `CoursePicker`
- `EmptyState`
- `ErrorState`
- `FullPageLoader`
- `PageHeader`
- `Pagination`
- `TopicSelect`
- Status and confidence badges

`src/components/layout/` contains the main layout and route-related UI, including:

- `MainLayout`
- `Sidebar`
- `Navbar`
- `AuthLayout`
- `ProtectedRoute`
- `GuestRoute`

### Styling architecture

Global styling is imported from `src/styles/main.scss`.

The stylesheet imports Bootstrap's Sass functions, project variables, Bootstrap variables/maps/mixins, selected Bootstrap component styles, and CourseMind-specific SCSS partials.

The project uses SCSS partials for areas such as:

- Variables and design tokens
- Base styles
- Shared components
- Layout
- Authentication
- Landing page
- Course workspace
- Status indicators
- Documents
- Syllabus
- Past papers
- Analytics
- Chat
- Practice
- Study plan
- Quiz duel
- Notifications
- Admin
- Dashboard
- ML views

### Design system notes

The repository's design guidance documents a light interface with a shared token system, Plus Jakarta Sans typography, Bootstrap-based components, and SCSS customization. Follow the existing tokens and shared components when extending the UI rather than introducing another component library or hardcoding duplicate design values.

### Icons and fonts

- Bootstrap Icons are imported in `src/main.jsx`.
- Plus Jakarta Sans font weights 400, 500, 600, 700, and 800 are imported from `@fontsource/plus-jakarta-sans`.

## 13. Environment Configuration

The frontend uses one application-specific Vite environment variable in the inspected source.

| Variable | Required | Purpose | Example |
|---|---|---|---|
| `VITE_API_URL` | Yes | Base URL for the Node.js/Express API | `http://localhost:5000/api/v1` |

The API client throws an error if this variable is not set.

### Local environment setup

In the frontend project root, create a `.env` file using `.env.example` as the reference.

**PowerShell:**

```powershell
Copy-Item .env.example .env
```

Then open `.env` and confirm the backend URL:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Replace the example URL if the backend uses another host, port, or API prefix.

Vite exposes variables prefixed with `VITE_` to client-side code. Do not place private API keys, database passwords, service-role keys, or other server secrets in frontend environment variables.

## 14. Prerequisites

Install the following before starting the frontend:

- Node.js with an npm version compatible with the installed Node.js release.
- npm, which is distributed with Node.js.
- The CourseMind AI Node.js backend running and reachable at the configured `VITE_API_URL`.
- A configured backend environment with its required external services.

The repository contains `package-lock.json`, so `npm ci` is the preferred dependency-installation command for a clean, lockfile-based installation.

The inspected repository does not declare a specific `engines.node` version in `package.json`. Use a Node.js release compatible with Vite 8 and the installed dependency versions.

## 15. Installation and Local Setup

### Step 1: Extract or clone the frontend repository

Open PowerShell and navigate to the frontend project directory:

```powershell
cd path\to\CourseMind_AI_Frontend_Repo
```

Use the actual folder path on your machine.

### Step 2: Install dependencies

```powershell
npm ci
```

If you intentionally do not have a usable lockfile, `npm install` is the alternative. This repository includes `package-lock.json`, so prefer `npm ci`.

### Step 3: Configure the environment

```powershell
Copy-Item .env.example .env
```

Open `.env` and set the backend API URL:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

This value must match the actual address and API prefix configured by the backend.

### Step 4: Start the backend

Start the CourseMind AI Node.js backend separately. The frontend's default example points to:

```text
http://localhost:5000/api/v1
```

Confirm that the backend is listening on the configured host and port before testing authenticated or data-driven pages.

### Step 5: Start the frontend development server

```powershell
npm run dev
```

The Vite configuration sets:

- Host: `0.0.0.0` (Vite `host: true`)
- Port: `5173`
- Strict port: enabled

Open the frontend in your browser:

```text
http://localhost:5173
```

Because `strictPort` is enabled, Vite will fail to start if port `5173` is already occupied rather than silently selecting another port. This is intentional in the repository configuration.

## 16. Available NPM Scripts

The scripts are defined in `package.json`.

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates the production build |
| `npm run preview` | Serves the generated production build locally |
| `npm run lint` | Runs Oxlint |

Run linting with:

```powershell
npm run lint
```

## 17. Production Build and Preview

### Create a production build

```powershell
npm run build
```

Vite generates the production output in the `dist/` directory by default.

### Preview the production build locally

```powershell
npm run preview
```

Vite starts a local preview server for the generated build. Use the URL printed in the terminal.

### Deployment considerations

When deploying the frontend:

1. Set `VITE_API_URL` to the publicly reachable backend API base URL.
2. Build the frontend with `npm run build`.
3. Deploy the generated `dist/` directory to a static hosting provider.
4. Configure the hosting provider to serve `index.html` for application routes so React Router's client-side routes work after direct navigation or refresh.
5. Configure backend CORS to allow the deployed frontend origin.
6. Ensure the backend URL uses HTTPS when the deployed frontend is served over HTTPS.

Vite environment variables are embedded during the build. Changing the deployment environment variable after building does not automatically rewrite the already-generated JavaScript bundle; rebuild after changing the value.

## 18. How the Frontend Works with the Other Services

CourseMind AI is organized into three application codebases and shared infrastructure.

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React, Vite | User interface and browser-side application behavior |
| Main backend | Node.js, Express | Public API, authentication, application data operations, and coordination of AI requests |
| AI services | Python, FastAPI | AI/document-processing capabilities invoked by the backend |
| Database and storage | Supabase | Application data, document storage, and related database capabilities |
| AI model provider | Google Gemini | Generative AI and embedding capabilities used by AI services |

### Request flow

```mermaid
sequenceDiagram
    participant User
    participant UI as React Frontend
    participant API as Node/Express Backend
    participant AI as Python AI Services
    participant DB as Supabase
    participant Gemini as Google Gemini

    User->>UI: Performs an action
    UI->>API: HTTP request with API payload and access token
    API->>DB: Reads or writes application data
    opt AI-backed operation
        API->>AI: Internal AI service request
        AI->>DB: Retrieves or stores relevant data
        AI->>Gemini: AI/embedding request
        Gemini-->>AI: Model response
        AI-->>API: AI result
    end
    API-->>UI: Standard API response
    UI-->>User: Updates the screen
```

This diagram represents the high-level service responsibility described by the project documentation. The exact sequence varies by endpoint and operation.

### Important integration boundary

The frontend's configured API client points to the Node backend. It does not expose the internal AI service URL or internal AI authentication key to the browser. AI calls should therefore be made through the backend's public API routes.

### Local service startup order

For a complete local environment:

1. Start and configure the required Supabase project/services.
2. Start the Python AI services if the backend operation being tested requires them.
3. Start the Node.js backend with its database and AI-service configuration.
4. Start the React frontend using `npm run dev`.

The frontend can start without the backend, but login, course data, document operations, and other API-backed features will not work until the backend is reachable.

The AI service is not required for every frontend page to render. It is required indirectly for AI-backed operations when the backend delegates those operations to it.

## 19. Error Handling and User Feedback

The frontend uses several mechanisms to communicate errors and request state:

- `ErrorState` and route-level error handling for page or route failures.
- `FullPageLoader` while authentication is being checked.
- Feature-specific skeletons and loading components.
- `react-hot-toast` for success/error notifications.
- Axios response handling for authentication refresh and AI quota headers.
- TanStack Query retry rules for eligible query failures.
- Feature-level error helpers, including AI error-message handling.

The project API contract describes common backend error categories such as validation errors, unauthorized requests, forbidden access, not found, conflict, payload-too-large, rate limiting, service unavailable, and internal errors. Individual feature screens should handle errors appropriate to their API operations.

## 20. Troubleshooting

### `VITE_API_URL is not set`

**Cause:** The frontend API client cannot find the required environment variable.

**Solution:**

```powershell
Copy-Item .env.example .env
```

Confirm `.env` contains:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Restart the Vite development server after changing environment variables.

### Frontend starts, but API requests fail

Check:

1. Is the Node.js backend running?
2. Does `VITE_API_URL` contain the correct protocol, host, port, and `/api/v1` prefix?
3. Is the backend reachable directly?
4. Does the backend allow the frontend origin through CORS?
5. Are the backend's database and required services configured?

### CORS error in the browser

The backend must allow the exact frontend origin. The Vite development server is configured for port `5173`, so the local origin is normally:

```text
http://localhost:5173
```

Check the backend CORS configuration rather than trying to solve a server-side CORS restriction in frontend code.

### Port `5173` is already in use

The Vite configuration has `strictPort: true`. Stop the process using port `5173`, then run:

```powershell
npm run dev
```

Do not assume Vite will select another port automatically.

### Dependencies fail to install

Try a clean lockfile-based installation:

```powershell
Remove-Item -Recurse -Force node_modules
npm ci
```

If the error persists, check the installed Node.js/npm versions and the package-manager error output.

### Login or session repeatedly fails

Check:

- The backend is reachable.
- The API URL points to the correct backend environment.
- The backend authentication routes are available.
- The browser is not blocking the required requests.
- The backend session/refresh-token configuration is correct.

The frontend clears the local session when refresh-token renewal itself returns an unauthorized response.

### Production page refresh returns 404

The application uses client-side React Router routes. Configure the static hosting provider to rewrite unknown application paths to `index.html`.

### Build or lint errors

Run the commands separately to identify which step fails:

```powershell
npm run lint
npm run build
```

Use the first reported error as the starting point. Do not treat a successful development server startup as proof that the production build is valid.

## 21. Development Notes

- Keep API requests in feature service files rather than embedding request logic throughout page components.
- Use feature hooks for server-state queries and mutations.
- Reuse the shared Axios client so authentication and response handling remain consistent.
- Reuse existing shared UI components before creating duplicates.
- Keep validation schemas close to their feature.
- Use the existing SCSS tokens and partials when adding or changing UI styles.
- Keep student and administrator routes protected by the existing role-based route structure.
- Do not place private backend or AI credentials in `VITE_` variables. Vite client variables are visible to browser users.
- The backend remains responsible for authorization, data validation, and access control. Frontend route guards improve navigation and UX but are not a security boundary.

---

## Repository Verification Notes

This README was prepared by inspecting the uploaded frontend repository, including its `package.json`, `.env.example`, Vite configuration, application entry point, router, providers, API client, query client, authentication context, feature folders, shared components, styles, and project documentation.

The repository's `.env.example` contains `VITE_API_URL=http://localhost:5000/api/v1`. This is documented as the frontend's example backend URL, not a guarantee that every developer's local backend uses that address.

The frontend source does not define a separate browser-facing AI Services URL. AI-backed features use the frontend's backend API integration.

The repository does not declare a specific Node.js engine version in `package.json`; use a Node.js version compatible with the installed Vite and dependency versions.

