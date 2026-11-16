import { ROLES } from '@/constants/roles';

export const ROUTES = Object.freeze({
    HOME: '/',
    LOGIN: '/login',
    REGISTER: '/register',
    DASHBOARD: '/dashboard',
    COURSES: '/courses',
    COURSE_DETAIL: '/courses/:courseId',
    ADMIN: '/admin',
    ADMIN_USERS: '/admin/users',
    ADMIN_COURSES: '/admin/courses',
});

export const courseDetailPath = (courseId) => `/courses/${courseId}`;

/** Where a signed-in user lands by default. */
export const getHomeRoute = (role) => (role === ROLES.ADMIN ? ROUTES.ADMIN : ROUTES.DASHBOARD);