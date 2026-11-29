import { apiClient, unwrap, unwrapList } from '@/services/apiClient';
import { REVIEW_STATUSES } from '../constants';

const STATUSES = [REVIEW_STATUSES.PENDING, REVIEW_STATUSES.REVIEWED, REVIEW_STATUSES.REJECTED];

/**
 * Past Paper Service - Axios calls only.
 * Endpoints:
 *   GET /courses/:courseId/past-questions
 *   POST /courses/:courseId/past-questions
 *   PATCH /past-questions/:id
 *   DELETE /past-questions/:id
 *   POST /past-questions/:id/topics
 *   POST /past-questions/:id/topics/:topicId/confirm
 *   DELETE /past-questions/:id/topics/:topicId
 */
export const pastPaperService = {
    /**
     * List questions for a course with optional filters and pagination.
     * @returns {Promise<{ items: object[], meta: object }>}
     */
    async list(courseId, params = {}) {
        const query = {};
        if (params.page) query.page = params.page;
        if (params.limit) query.limit = params.limit;
        if (params.search?.trim()) query.search = params.search.trim();
        if (params.review_status) query.review_status = params.review_status;
        if (params.paper_year) query.paper_year = Number(params.paper_year);
        if (params.document_id) query.document_id = params.document_id;
        if (
            params.predicted_difficulty === 'easy' ||
            params.predicted_difficulty === 'medium' ||
            params.predicted_difficulty === 'hard'
        ) {
            query.predicted_difficulty = params.predicted_difficulty;
        }

        const response = await apiClient.get(`/courses/${courseId}/past-questions`, {
            params: query,
        });
        return unwrapList(response);
    },

    /**
     * Course-wide question counts per status (3 lightweight limit=1 queries).
     * @returns {Promise<{ total: number, pending: number, reviewed: number, rejected: number }>}
     */
    async getStats(courseId) {
        const results = await Promise.all(
            STATUSES.map((status) =>
                apiClient.get(`/courses/${courseId}/past-questions`, {
                    params: { review_status: status, limit: 1 },
                })
            )
        );

        const counts = {
            [REVIEW_STATUSES.PENDING]: results[0].data.meta?.total ?? 0,
            [REVIEW_STATUSES.REVIEWED]: results[1].data.meta?.total ?? 0,
            [REVIEW_STATUSES.REJECTED]: results[2].data.meta?.total ?? 0,
        };

        const total = counts[REVIEW_STATUSES.PENDING] + counts[REVIEW_STATUSES.REVIEWED] + counts[REVIEW_STATUSES.REJECTED];

        return { ...counts, total };
    },

    /**
     * Create a new past paper question.
     * @returns {Promise<object>}
     */
    async create(courseId, payload) {
        return unwrap(await apiClient.post(`/courses/${courseId}/past-questions`, payload));
    },

    /**
     * Update an existing past paper question.
     * @returns {Promise<object>}
     */
    async update(id, changes) {
        return unwrap(await apiClient.patch(`/past-questions/${id}`, changes));
    },

    /**
     * Delete a question.
     * @returns {Promise<{ id: string }>}
     */
    async remove(id) {
        return unwrap(await apiClient.delete(`/past-questions/${id}`));
    },

    /**
     * Map a syllabus topic to a question.
     * @returns {Promise<object>}
     */
    async mapTopic(questionId, topicId) {
        return unwrap(await apiClient.post(`/past-questions/${questionId}/topics`, { topic_id: topicId }));
    },

    /**
     * Confirm an AI-suggested topic mapping as a manual mapping.
     * @returns {Promise<object>}
     */
    async confirmTopicMapping(questionId, topicId) {
        return unwrap(
            await apiClient.post(`/past-questions/${questionId}/topics/${topicId}/confirm`)
        );
    },

    /**
     * Unmap a syllabus topic from a question.
     * @returns {Promise<{ id: string }>}
     */
    async unmapTopic(questionId, topicId) {
        return unwrap(await apiClient.delete(`/past-questions/${questionId}/topics/${topicId}`));
    },
};

export default pastPaperService;
