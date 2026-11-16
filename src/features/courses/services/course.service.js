import { apiClient, unwrap, unwrapList } from '@/services/apiClient';

/**
 * Course Service - Centralizes all Course API communication with the backend.
 * Endpoints correspond to Backend/src/modules/courses/course.routes.js
 */
export const courseService = {
    /**
     * Retrieve paginated list of courses with optional search and sorting.
     * @param {object} params
     * @param {number} [params.page=1]
     * @param {number} [params.limit=10]
     * @param {string} [params.search]
     * @param {'created_at'|'updated_at'|'title'} [params.sort_by='created_at']
     * @param {'asc'|'desc'} [params.order='desc']
     * @returns {Promise<{ items: Array, meta: object }>}
     */
    async getCourses(params = {}) {
        const cleanParams = {};

        if (params.page) cleanParams.page = params.page;
        if (params.limit) cleanParams.limit = params.limit;
        if (params.search && params.search.trim()) cleanParams.search = params.search.trim();
        if (params.sort_by) cleanParams.sort_by = params.sort_by;
        if (params.order) cleanParams.order = params.order;

        const response = await apiClient.get('/courses', { params: cleanParams });
        return unwrapList(response);
    },

    /**
     * Retrieve a specific course by ID.
     * @param {string} id UUID of the course
     * @returns {Promise<object>} Course entity
     */
    async getCourseById(id) {
        if (!id) throw new Error('Course ID is required');
        const response = await apiClient.get(`/courses/${id}`);
        return unwrap(response);
    },

    /**
     * Create a new course.
     * @param {object} payload { title, course_code?, semester?, description? }
     * @returns {Promise<object>} Created course entity
     */
    async createCourse(payload) {
        const response = await apiClient.post('/courses', payload);
        return unwrap(response);
    },

    /**
     * Update an existing course by ID.
     * @param {string} id UUID of the course
     * @param {object} changes Subset of { title, course_code, semester, description }
     * @returns {Promise<object>} Updated course entity
     */
    async updateCourse(id, changes) {
        if (!id) throw new Error('Course ID is required');
        const response = await apiClient.patch(`/courses/${id}`, changes);
        return unwrap(response);
    },

    /**
     * Delete a course by ID.
     * @param {string} id UUID of the course
     * @returns {Promise<{ id: string }>} Deleted course ID
     */
    async deleteCourse(id) {
        if (!id) throw new Error('Course ID is required');
        const response = await apiClient.delete(`/courses/${id}`);
        return unwrap(response);
    },
};

export default courseService;
