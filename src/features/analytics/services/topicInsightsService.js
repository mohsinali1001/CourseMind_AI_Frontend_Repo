import { apiClient, unwrap } from '@/services/apiClient';

/**
 * Service for Topic Insights & Analytics.
 * Connects to Node API which proxies to the AI service layer.
 */
export const topicInsightsService = {
    /**
     * Fetch topic-level statistics for a course.
     * Endpoint: GET /courses/:courseId/ai/topic-stats
     *
     * @param {string} courseId - UUID of the course
     * @returns {Promise<{ course_has_frequency_data: boolean, topics: Array }>}
     */
    async getTopicStats(courseId) {
        if (!courseId) throw new Error('courseId is required to fetch topic stats');
        const response = await apiClient.get(`/courses/${courseId}/ai/topic-stats`);
        return unwrap(response);
    },
};

export default topicInsightsService;
