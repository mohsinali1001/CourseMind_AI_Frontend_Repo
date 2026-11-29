import { apiClient, unwrap, unwrapList } from '@/services/apiClient';
import { mlService } from '@/features/ml/services/ml.service';

/**
 * Admin Service - Centralizes API communication with the backend admin endpoints:
 * GET /admin/stats
 * GET /admin/users
 * GET /admin/courses
 * GET /admin/jobs
 * GET/POST /admin/ml/performance/* & /ml/patterns/* (via mlService)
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

    /**
     * Suspend a student account with an optional administrative reason (1-500 chars).
     * @param {string} userId
     * @param {{ reason?: string }} [payload={}]
     */
    async suspendUser(userId, payload = {}) {
        const trimmed = payload?.reason?.trim();
        const body = trimmed ? { reason: trimmed } : {};
        const response = await apiClient.post(`/admin/users/${userId}/suspend`, body);
        return unwrap(response);
    },

    /**
     * Restore a previously suspended user account.
     * @param {string} userId
     */
    async restoreUser(userId) {
        const response = await apiClient.post(`/admin/users/${userId}/restore`);
        return unwrap(response);
    },

    /**
     * Fetch background document processing queue counts, oldest queued job, and recent failures.
     */
    async getProcessingJobs() {
        const response = await apiClient.get('/admin/jobs');
        return unwrap(response);
    },

    /**
     * Fetch global pooled performance model status and readiness.
     */
    getPerformanceModelStatus() {
        return mlService.getPerformanceStatus();
    },

    /**
     * Retrain the global pooled performance model across anonymised answers.
     * @param {{ force?: boolean }} [payload]
     */
    trainPerformanceModel(payload = {}) {
        const body = payload?.force !== undefined ? { force: Boolean(payload.force) } : {};
        return mlService.trainPerformanceModel(body);
    },

    /**
     * Fetch global learning-pattern clustering model status and readiness.
     */
    getPatternsModelStatus() {
        return mlService.getPatternsStatus();
    },

    /**
     * Retrain the global learning-pattern clustering model across anonymised topic trajectories.
     * @param {{ force?: boolean }} [payload]
     */
    trainPatternsModel(payload = {}) {
        const body = payload?.force !== undefined ? { force: Boolean(payload.force) } : {};
        return mlService.trainPatternsModel(body);
    },
};

export default adminService;
