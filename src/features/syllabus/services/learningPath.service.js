import { apiClient, unwrap } from '@/services/apiClient';

/**
 * Learning Path Service (Stage 8C)
 * Connects to:
 * - POST /courses/:id/ai/agents/prerequisites/:topicId
 * - POST /courses/:id/ai/agents/syllabus/:topicId/subtree
 */
export const learningPathService = {
    /**
     * Compute prerequisite learning path using BFS from foundational topics to target topic.
     * @param {string} courseId
     * @param {string} topicId
     * @returns {Promise<{ target_topic_id: string, algorithm: string, path: Array<{ topic_id: string, topic_title: string, position: number }> }>}
     */
    async getPrerequisitePath(courseId, topicId) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/agents/prerequisites/${topicId}`,
            {}
        );
        return unwrap(response);
    },

    /**
     * Compute full topic descendant subtree using DFS.
     * @param {string} courseId
     * @param {string} topicId
     * @returns {Promise<{ root_topic_id: string, algorithm: string, topics: Array<{ topic_id: string, depth: number, topic_title: string }> }>}
     */
    async getSyllabusSubtree(courseId, topicId) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/agents/syllabus/${topicId}/subtree`,
            {}
        );
        return unwrap(response);
    },
};

export default learningPathService;
