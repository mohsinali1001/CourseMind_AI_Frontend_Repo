import { ROUTES } from '@/constants/routes';
import { ROLES } from '@/constants/roles';

/**
 * Status values:
 * - 'available': Fully routable destination.
 * - 'coming-soon': Roadmap item under development.
 */
export const NAVIGATION_STATUS = Object.freeze({
    AVAILABLE: 'available',
    COMING_SOON: 'coming-soon',
});

/**
 * Centralized navigation configuration for student and admin personas.
 *
 * Study tools (documents, syllabus, past papers, chat, practice ...) are NOT listed here.
 * They always belong to one course, so they live in the course workspace tabs
 * (see constants/courseTabs.js). While a course is open, the sidebar shows a course
 * picker so the student can switch course without losing the current tab.
 */
export const NAVIGATION_ITEMS = Object.freeze([
    // ---- MAIN ----
    {
        id: 'dashboard',
        label: 'Dashboard',
        path: ROUTES.DASHBOARD,
        icon: 'bi-grid-1x2-fill',
        group: 'MAIN',
        status: NAVIGATION_STATUS.AVAILABLE,
    },
    {
        id: 'courses',
        label: 'My Courses',
        path: ROUTES.COURSES,
        icon: 'bi-journal-bookmark-fill',
        group: 'MAIN',
        status: NAVIGATION_STATUS.AVAILABLE,
    },

    // ---- ADMINISTRATION (Admin Role Only) ----
    {
        id: 'admin-dashboard',
        label: 'Admin Overview',
        path: ROUTES.ADMIN,
        icon: 'bi-speedometer2',
        group: 'ADMINISTRATION',
        role: ROLES.ADMIN,
        status: NAVIGATION_STATUS.AVAILABLE,
    },
    {
        id: 'admin-users',
        label: 'User Directory',
        path: ROUTES.ADMIN_USERS,
        icon: 'bi-people',
        group: 'ADMINISTRATION',
        role: ROLES.ADMIN,
        status: NAVIGATION_STATUS.AVAILABLE,
    },
    {
        id: 'admin-courses',
        label: 'Course Inventory',
        path: ROUTES.ADMIN_COURSES,
        icon: 'bi-collection',
        group: 'ADMINISTRATION',
        role: ROLES.ADMIN,
        status: NAVIGATION_STATUS.AVAILABLE,
    },

    // ---- ACCOUNT ----
    {
        id: 'settings',
        label: 'Settings',
        path: '/settings',
        icon: 'bi-gear',
        group: 'ACCOUNT',
        status: NAVIGATION_STATUS.COMING_SOON,
        badge: 'Soon',
    },
]);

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
