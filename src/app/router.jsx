import { Navigate, createBrowserRouter } from 'react-router-dom';
import RootLayout from '@/app/RootLayout';
import RouteError from '@/app/RouteError';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import GuestRoute from '@/components/layout/GuestRoute';
import { COURSE_TAB, ROUTES } from '@/constants/routes';
import { COURSE_TABS } from '@/constants/courseTabs';
import { ROLES } from '@/constants/roles';

/**
 * Lazy-loads a page so each screen is its own chunk. Throws a clear
 * error for pages that have not been built yet.
 */
const page = (importer) => async () => {
    const module = await importer();
    if (!module.default) throw new Error('This page has not been built yet.');
    return { Component: module.default };
};

/**
 * Tabs whose feature has not shipped yet share one placeholder page.
 * When a stage ships, swap that tab's entry for a route that lazy-loads the real page, e.g.
 *   { path: COURSE_TAB.DOCUMENTS, lazy: page(() => import('@/features/documents/pages/DocumentsPage')) }
 * and add the tab id to SHIPPED_TABS so it is no longer given a placeholder.
 */
const SHIPPED_TABS = [
    COURSE_TAB.OVERVIEW,
    COURSE_TAB.DOCUMENTS,
    COURSE_TAB.SYLLABUS,
    COURSE_TAB.PAST_PAPERS,
    COURSE_TAB.INSIGHTS,
    COURSE_TAB.CHAT,
    COURSE_TAB.PRACTICE,
    COURSE_TAB.QUIZ_DUEL,
    COURSE_TAB.STUDY_PLAN,
];

const placeholderTabRoutes = COURSE_TABS.filter((tab) => !SHIPPED_TABS.includes(tab.id)).map(
    (tab) => ({
        path: tab.path,
        handle: { tab: tab.id },
        lazy: page(() => import('@/features/courses/pages/CourseToolPlaceholderPage')),
    })
);

export const router = createBrowserRouter([
    {
        element: <RootLayout />,
        errorElement: <RouteError />,
        HydrateFallback: () => null,
        children: [
            { path: ROUTES.HOME, lazy: page(() => import('@/features/landing/pages/LandingPage')) },

            {
                element: <GuestRoute />,
                children: [
                    { path: ROUTES.LOGIN, lazy: page(() => import('@/features/auth/pages/LoginPage')) },
                    { path: ROUTES.REGISTER, lazy: page(() => import('@/features/auth/pages/RegisterPage')) },
                    {
                        path: ROUTES.FORGOT_PASSWORD,
                        lazy: page(() => import('@/features/auth/pages/ForgotPasswordPage')),
                    },
                    {
                        path: ROUTES.RESET_PASSWORD,
                        lazy: page(() => import('@/features/auth/pages/ResetPasswordPage')),
                    },
                ],
            },

            {
                element: <ProtectedRoute />,
                children: [
                    {
                        lazy: page(() => import('@/components/layout/MainLayout')),
                        children: [
                            {
                                element: <ProtectedRoute roles={[ROLES.USER]} />,
                                children: [
                                    {
                                        path: ROUTES.DASHBOARD,
                                        lazy: page(() => import('@/features/dashboard/pages/DashboardPage')),
                                    },
                                    {
                                        path: ROUTES.COURSES,
                                        lazy: page(() => import('@/features/courses/pages/MyCoursesPage')),
                                    },
                                    {
                                        path: ROUTES.COURSE_DETAIL,
                                        lazy: page(() => import('@/features/courses/pages/CourseWorkspaceLayout')),
                                        children: [
                                            { index: true, element: <Navigate to={COURSE_TAB.OVERVIEW} replace /> },
                                            {
                                                path: COURSE_TAB.OVERVIEW,
                                                lazy: page(() => import('@/features/courses/pages/CourseOverviewPage')),
                                            },
                                            {
                                                path: COURSE_TAB.DOCUMENTS,
                                                handle: { tab: COURSE_TAB.DOCUMENTS },
                                                lazy: page(() => import('@/features/documents/pages/DocumentsPage')),
                                            },
                                            {
                                                path: COURSE_TAB.SYLLABUS,
                                                handle: { tab: COURSE_TAB.SYLLABUS },
                                                lazy: page(() => import('@/features/syllabus/pages/SyllabusPage')),
                                            },
                                            {
                                                path: COURSE_TAB.PAST_PAPERS,
                                                handle: { tab: COURSE_TAB.PAST_PAPERS },
                                                lazy: page(() => import('@/features/past-papers/pages/PastPapersPage')),
                                            },
                                            {
                                                path: COURSE_TAB.INSIGHTS,
                                                handle: { tab: COURSE_TAB.INSIGHTS },
                                                lazy: page(() => import('@/features/analytics/pages/TopicInsightsPage')),
                                            },
                                            {
                                                path: COURSE_TAB.CHAT,
                                                handle: { tab: COURSE_TAB.CHAT },
                                                lazy: page(() => import('@/features/ai-assistant/pages/AIChatPage')),
                                            },
                                            {
                                                path: COURSE_TAB.PRACTICE,
                                                handle: { tab: COURSE_TAB.PRACTICE },
                                                lazy: page(() => import('@/features/practice/pages/PracticePage')),
                                            },
                                            {
                                                path: COURSE_TAB.QUIZ_DUEL,
                                                handle: { tab: COURSE_TAB.QUIZ_DUEL },
                                                lazy: page(() => import('@/features/quiz-duel/pages/QuizDuelPage')),
                                            },
                                            {
                                                path: COURSE_TAB.STUDY_PLAN,
                                                handle: { tab: COURSE_TAB.STUDY_PLAN },
                                                lazy: page(() => import('@/features/study-plan/pages/StudyPlanPage')),
                                            },
                                            ...placeholderTabRoutes,
                                        ],
                                    },
                                ],
                            },
                            {
                                element: <ProtectedRoute roles={[ROLES.ADMIN]} />,
                                children: [
                                    {
                                        path: ROUTES.ADMIN,
                                        lazy: page(() => import('@/features/admin/pages/AdminDashboardPage')),
                                    },
                                    {
                                        path: ROUTES.ADMIN_USERS,
                                        lazy: page(() => import('@/features/admin/pages/AdminUsersPage')),
                                    },
                                    {
                                        path: ROUTES.ADMIN_COURSES,
                                        lazy: page(() => import('@/features/admin/pages/AdminCoursesPage')),
                                    },
                                    {
                                        path: ROUTES.ADMIN_JOBS,
                                        lazy: page(() => import('@/features/admin/pages/AdminJobsPage')),
                                    },
                                    {
                                        path: ROUTES.ADMIN_MODELS,
                                        lazy: page(() => import('@/features/admin/pages/AdminModelsPage')),
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },

            { path: '*', lazy: page(() => import('@/features/errors/pages/NotFoundPage')) },
        ],
    },
]);