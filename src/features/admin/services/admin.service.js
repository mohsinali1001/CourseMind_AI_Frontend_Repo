import { apiClient, unwrap, unwrapList } from '@/services/apiClient';

/**
 * Admin Service - Centralizes API communication with the backend admin endpoints:
 * GET /admin/stats
 * GET /admin/users
 * GET /admin/courses
 */
export const adminService = {
    /**
     * Retrieve aggregate platform statistics.
     * @returns {Promise<{
     *   total_users: number,
     *   total_admins: number,
     *   new_users_last_7_days: number,
     *   total_courses: number,
     *   new_courses_last_7_days: number
     * }>}
     */
    async getStats() {
        const response = await apiClient.get('/admin/stats');
        return unwrap(response);
    },

    /**
     * Retrieve paginated user directory.
     * @param {object} params
     * @param {number} [params.page=1]
     * @param {number} [params.limit=10]
     * @param {string} [params.search]
     * @returns {Promise<{ items: Array, meta: object }>}
     */
    async getUsers(params = {}) {
        const cleanParams = {};
        if (params.page) cleanParams.page = params.page;
        if (params.limit) cleanParams.limit = params.limit;
        if (params.search && params.search.trim()) cleanParams.search = params.search.trim();

        const response = await apiClient.get('/admin/users', { params: cleanParams });
        return unwrapList(response);
    },

    /**
     * Retrieve paginated course inventory with owner details.
     * @param {object} params
     * @param {number} [params.page=1]
     * @param {number} [params.limit=10]
     * @param {string} [params.search]
     * @returns {Promise<{ items: Array, meta: object }>}
     */
    async getCourses(params = {}) {
        const cleanParams = {};
        if (params.page) cleanParams.page = params.page;
        if (params.limit) cleanParams.limit = params.limit;
        if (params.search && params.search.trim()) cleanParams.search = params.search.trim();

        const response = await apiClient.get('/admin/courses', { params: cleanParams });
        return unwrapList(response);
    },
};

export default adminService;
