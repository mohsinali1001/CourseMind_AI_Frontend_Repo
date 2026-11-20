import { apiClient, unwrap } from '@/services/apiClient';

/**
 * Syllabus Service — Axios calls only.
 * Topics: GET/POST /courses/:courseId/topics, PATCH /topics/:id, DELETE /topics/:id
 * Prerequisites: GET/POST /courses/:courseId/prerequisites, DELETE /prerequisites/:id
 */
export const syllabusService = {
    // ── Topics ──────────────────────────────────────────────────────────────────

    /** Returns the flat topic list for the course. */
    async getTopics(courseId) {
        return unwrap(await apiClient.get(`/courses/${courseId}/topics`));
    },

    /** Creates a new topic. Returns the created topic. */
    async createTopic(courseId, payload) {
        return unwrap(await apiClient.post(`/courses/${courseId}/topics`, payload));
    },

    /** Updates one or more fields of a topic. At least one field required. */
    async updateTopic(id, changes) {
        return unwrap(await apiClient.patch(`/topics/${id}`, changes));
    },

    /** Deletes a topic. Children become top-level automatically on the backend. */
    async deleteTopic(id) {
        return unwrap(await apiClient.delete(`/topics/${id}`));
    },

    // ── Prerequisites ────────────────────────────────────────────────────────────

    /** Returns all prerequisite edges for the course. */
    async getPrerequisites(courseId) {
        return unwrap(await apiClient.get(`/courses/${courseId}/prerequisites`));
    },

    /**
     * Adds a prerequisite edge.
     * { topic_id, prerequisite_topic_id } — topic_id REQUIRES prerequisite_topic_id.
     */
    async addPrerequisite(courseId, payload) {
        return unwrap(await apiClient.post(`/courses/${courseId}/prerequisites`, payload));
    },

    /** Removes a prerequisite edge by edge ID (not topic IDs). */
    async removePrerequisite(edgeId) {
        return unwrap(await apiClient.delete(`/prerequisites/${edgeId}`));
    },
};

export default syllabusService;
