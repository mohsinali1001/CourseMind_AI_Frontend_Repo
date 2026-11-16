import { createBrowserRouter } from 'react-router-dom';
import RouteError from '@/app/RouteError';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import GuestRoute from '@/components/layout/GuestRoute';
import { ROUTES } from '@/constants/routes';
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

export const router = createBrowserRouter([
    {
        errorElement: <RouteError />,
        children: [
            { path: ROUTES.HOME, lazy: page(() => import('@/features/landing/pages/LandingPage')) },

            {
                element: <GuestRoute />,
                children: [
                    { path: ROUTES.LOGIN, lazy: page(() => import('@/features/auth/pages/LoginPage')) },
                    { path: ROUTES.REGISTER, lazy: page(() => import('@/features/auth/pages/RegisterPage')) },
                ],
            },

            {
                element: <ProtectedRoute />,
                children: [
                    {
                        lazy: page(() => import('@/components/layout/MainLayout')),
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
                                lazy: page(() => import('@/features/courses/pages/CourseDetailPage')),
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
                                ],
                            },
                        ],
                    },
                ],
            },

            // Temporary check page, development only. Removed in Part D.
            ...(import.meta.env.DEV
                ? [{ path: '/__foundation', lazy: page(() => import('@/app/FoundationCheck')) }]
                : []),

            { path: '*', lazy: page(() => import('@/features/errors/pages/NotFoundPage')) },
        ],
    },
]);