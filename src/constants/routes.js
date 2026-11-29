import { ROLES } from '@/constants/roles';

export const ROUTES = Object.freeze({
    HOME: '/',
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
    RESET_PASSWORD: '/reset-password',
    DASHBOARD: '/dashboard',
    COURSES: '/courses',
    COURSE_DETAIL: '/courses/:courseId',
    ADMIN: '/admin',
    ADMIN_USERS: '/admin/users',
    ADMIN_COURSES: '/admin/courses',
    ADMIN_JOBS: '/admin/jobs',
    ADMIN_MODELS: '/admin/models',
});

/** Path segments of the course workspace tabs (relative to /courses/:courseId). */
export const COURSE_TAB = Object.freeze({
    OVERVIEW: 'overview',
    DOCUMENTS: 'documents',
    SYLLABUS: 'syllabus',
    PAST_PAPERS: 'past-papers',
    CHAT: 'chat',
    PRACTICE: 'practice',
    QUIZ_DUEL: 'quiz-duel',
    INSIGHTS: 'insights',
    STUDY_PLAN: 'study-plan',
});

const COURSE_TAB_VALUES = Object.values(COURSE_TAB);

export const isCourseTab = (value) => COURSE_TAB_VALUES.includes(value);

/** "/courses/:id" (redirects to the overview tab). */
export const courseDetailPath = (courseId) => `/courses/${courseId}`;

/** Course-scoped path, e.g. coursePath(id, COURSE_TAB.DOCUMENTS) -> "/courses/<id>/documents". */
export const coursePath = (courseId, tab = COURSE_TAB.OVERVIEW) =>
    `/courses/${courseId}/${tab}`;

/** Where a signed-in user lands by default. */
export const getHomeRoute = (role) => (role === ROLES.ADMIN ? ROUTES.ADMIN : ROUTES.DASHBOARD);

/** Resolves post-login destination while keeping admin and student routes separated. */
export const getPostLoginRoute = (role, from) => {
    const home = getHomeRoute(role);
    const fromPath = from?.pathname;
    if (!fromPath) return home;
    if (role === ROLES.ADMIN && !fromPath.startsWith(ROUTES.ADMIN)) return home;
    if (role !== ROLES.ADMIN && fromPath.startsWith(ROUTES.ADMIN)) return home;
    return `${fromPath}${from.search ?? ''}`;
};
