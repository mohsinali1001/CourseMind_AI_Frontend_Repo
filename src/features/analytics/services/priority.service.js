import { apiClient, unwrap } from '@/services/apiClient';

/**
 * Priority & Evidence Analytics Service (Stage F14).
 * Connects to:
 * - GET /courses/:courseId/priority
 * - GET /courses/:courseId/topics/:topicId/evidence
 * - GET /courses/:courseId/paper-insights
 */
export const priorityService = {
    async getPriority(courseId) {
        const res = await apiClient.get(`/courses/${courseId}/priority`);
        return unwrap(res);
    },

    async getTopicEvidence(courseId, topicId) {
        const res = await apiClient.get(`/courses/${courseId}/topics/${topicId}/evidence`);
        return unwrap(res);
    },

    async getPaperInsights(courseId) {
        const res = await apiClient.get(`/courses/${courseId}/paper-insights`);
        return unwrap(res);
    },
    async getCoverage(courseId) {
        const res = await apiClient.get(`/courses/${courseId}/coverage`);
        return unwrap(res);
    },
    async getGaps(courseId) {
        const res = await apiClient.get(`/courses/${courseId}/gaps`);
        const raw = unwrap(res);
        if (Array.isArray(raw)) return raw;
        if (Array.isArray(raw?.gaps)) return raw.gaps;
        if (Array.isArray(raw?.items)) return raw.items;
        return [];
    },
    async getMaterialSuggestions(courseId, topicId, { limit = 20 } = {}) {
        const res = await apiClient.get(
            `/courses/${courseId}/topics/${topicId}/material/suggestions`,
            { params: { limit } },
        );
        return unwrap(res);
    },
    async linkTopicMaterial(courseId, topicId, payload) {
        const body = {
            chunk_id: payload.chunk_id,
            method: payload.method,
            ...(payload.similarity != null ? { similarity: payload.similarity } : {}),
        };
        const res = await apiClient.post(
            `/courses/${courseId}/topics/${topicId}/material`,
            body,
        );
        return unwrap(res);
    },
    async getKnowledgeMap(courseId) {
        const res = await apiClient.get(`/courses/${courseId}/knowledge-map`);
        return unwrap(res);
    },
    async getTopicKnowledge(courseId, topicId, { limit = 20 } = {}) {
        const res = await apiClient.get(
            `/courses/${courseId}/knowledge-map/topics/${topicId}`,
            { params: { limit } },
        );
        return unwrap(res);
    },
    async getPriorityWeights(courseId) {
        const res = await apiClient.get(`/courses/${courseId}/priority/weights`);
        return unwrap(res);
    },
    async updatePriorityWeights(courseId, weights) {
        const res = await apiClient.put(`/courses/${courseId}/priority/weights`, {
            frequency: weights.frequency,
            marks: weights.marks,
            syllabus_weight: weights.syllabus_weight,
            mastery: weights.mastery,
        });
        return unwrap(res);
    },
};

export default priorityService;
