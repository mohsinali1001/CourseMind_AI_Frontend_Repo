import { COURSE_TAB, ROUTES, coursePath } from '@/constants/routes';
import { ROLES } from '@/constants/roles';

export const NAVIGATION_STATUS = Object.freeze({
    AVAILABLE: 'available',
    COMING_SOON: 'coming-soon',
});

/**
 * Centralized navigation configuration for student and admin personas.
 * Only implemented routes are listed here.
 */
export const NAVIGATION_ITEMS = Object.freeze([
    // ---- MAIN (Student Role Only) ----
    {
        id: 'dashboard',
        label: 'Dashboard',
        path: ROUTES.DASHBOARD,
        icon: 'bi-grid-1x2-fill',
        group: 'MAIN',
        role: ROLES.USER,
        status: NAVIGATION_STATUS.AVAILABLE,
    },
    {
        id: 'courses',
        label: 'My Courses',
        path: ROUTES.COURSES,
        icon: 'bi-journal-bookmark-fill',
        group: 'MAIN',
        role: ROLES.USER,
        status: NAVIGATION_STATUS.AVAILABLE,
    },

    // ---- ADMIN (Admin Role Only) ----
    {
        id: 'admin-dashboard',
        label: 'Admin Dashboard',
        path: ROUTES.ADMIN,
        icon: 'bi-speedometer2',
        group: 'ADMIN',
        role: ROLES.ADMIN,
        status: NAVIGATION_STATUS.AVAILABLE,
    },
    {
        id: 'admin-users',
        label: 'Manage Users',
        path: ROUTES.ADMIN_USERS,
        icon: 'bi-people',
        group: 'ADMIN',
        role: ROLES.ADMIN,
        status: NAVIGATION_STATUS.AVAILABLE,
    },
    {
        id: 'admin-courses',
        label: 'All Courses',
        path: ROUTES.ADMIN_COURSES,
        icon: 'bi-collection',
        group: 'ADMIN',
        role: ROLES.ADMIN,
        status: NAVIGATION_STATUS.AVAILABLE,
    },
    {
        id: 'admin-jobs',
        label: 'Processing Jobs',
        path: ROUTES.ADMIN_JOBS,
        icon: 'bi-cpu',
        group: 'ADMIN',
        role: ROLES.ADMIN,
        status: NAVIGATION_STATUS.AVAILABLE,
    },
    {
        id: 'admin-models',
        label: 'Global Models',
        path: ROUTES.ADMIN_MODELS,
        icon: 'bi-diagram-3',
        group: 'ADMIN',
        role: ROLES.ADMIN,
        status: NAVIGATION_STATUS.AVAILABLE,
    },

    // ---- ACCOUNT ----
    {
        id: 'settings',
        label: 'Account Profile',
        path: '#profile',
        icon: 'bi-person-gear',
        group: 'ACCOUNT',
        status: NAVIGATION_STATUS.AVAILABLE,
    },
]);

/**
 * All 9 implemented course workspace study tools scoped to the active courseId.
 */
export function getStudyToolLinks(courseId) {
    if (!courseId) return [];
    return [
        {
            id: 'study-overview',
            label: 'Overview',
            path: coursePath(courseId, COURSE_TAB.OVERVIEW),
            icon: 'bi-grid-1x2',
        },
        {
            id: 'study-documents',
            label: 'Documents',
            path: coursePath(courseId, COURSE_TAB.DOCUMENTS),
            icon: 'bi-folder2-open',
        },
        {
            id: 'study-syllabus',
            label: 'Syllabus',
            path: coursePath(courseId, COURSE_TAB.SYLLABUS),
            icon: 'bi-diagram-3',
        },
        {
            id: 'study-past-papers',
            label: 'Past Papers',
            path: coursePath(courseId, COURSE_TAB.PAST_PAPERS),
            icon: 'bi-journal-text',
        },
        {
            id: 'study-chat',
            label: 'AI Chat',
            path: coursePath(courseId, COURSE_TAB.CHAT),
            icon: 'bi-stars',
        },
        {
            id: 'study-practice',
            label: 'Practice & Drill',
            path: coursePath(courseId, COURSE_TAB.PRACTICE),
            icon: 'bi-lightning-charge',
        },
        {
            id: 'study-quiz-duel',
            label: 'Quiz Duel',
            path: coursePath(courseId, COURSE_TAB.QUIZ_DUEL),
            icon: 'bi-grid-3x3-gap',
        },
        {
            id: 'study-insights',
            label: 'Topic Insights',
            path: coursePath(courseId, COURSE_TAB.INSIGHTS),
            icon: 'bi-graph-up-arrow',
        },
        {
            id: 'study-plan',
            label: 'Study Plan',
            path: coursePath(courseId, COURSE_TAB.STUDY_PLAN),
            icon: 'bi-calendar-check',
        },
    ];
}

/**
 * Filter navigation items by user role and group them by category.
 */
export function getNavigationGroups(userRole) {
    const visibleItems = NAVIGATION_ITEMS.filter((item) => {
        if (!item.role) return true;
        return item.role === userRole;
    });

    const groupsMap = new Map();

    for (const item of visibleItems) {
        if (!groupsMap.has(item.group)) {
            groupsMap.set(item.group, []);
        }
        groupsMap.get(item.group).push(item);
    }

    return Array.from(groupsMap.entries()).map(([group, items]) => ({
        group,
        items,
    }));
}
