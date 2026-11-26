import { apiClient } from '@/services/apiClient';

/**
 * Fetches the aggregated course dashboard metrics (coverage, mastery,
 * revision task progress, practice performance, and per-topic details).
 *
 * @param {string} courseId
 * @returns {Promise<object>}
 */
export async function getCourseDashboard(courseId) {
    const response = await apiClient.get(
        `/courses/${courseId}/ai/agents/course-dashboard`
    );
    return response.data.data;
}

export default { getCourseDashboard };
