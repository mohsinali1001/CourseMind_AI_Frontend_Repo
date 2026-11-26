import { apiClient, unwrap } from '@/services/apiClient';
import { PLAN_GENERATE_TIMEOUT_MS } from '../constants';

/**
 * Study Plan & AI Agent Advisor Service (Stage 8)
 * Connects to:
 * - POST /courses/:id/ai/agents/dashboard
 * - POST /courses/:id/ai/agents/study-plan/current
 * - POST /courses/:id/ai/agents/study-plan/generate
 * - POST /courses/:id/ai/agents/study-plan/complete
 */
export const studyPlanService = {
    /**
     * Fetch AI Agent Dashboard recommendations, alerts, reminders, and revision order.
     * @param {string} courseId
     * @returns {Promise<{ study_alerts: Array<{ type: string, message: string, priority: string, topic_id?: string, topic_title?: string, document_id?: string }>, topic_reminders: Array<{ topic_id: string, topic_title: string, message: string, reason: string, days_since_practice?: number, attempts?: number }>, recommended_next_action: null | { topic_id: string, topic_title: string, utility_score: number, reasons: string[] }, quick_revision_order: Array<any> }>}
     */
    async getAgentDashboard(courseId) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/agents/dashboard`,
            {}
        );
        return unwrap(response);
    },

    /**
     * Retrieve the active study plan for a course (or null if none generated yet).
     * @param {string} courseId
     * @returns {Promise<null | { plan: { id: string, exam_date: string, status: string, summary: any }, items: Array<{ id: string, plan_id: string, topic_id: string, planned_date: string, position: number, utility_score: number, reason: string, is_done: boolean, done_at: string | null }> }>}
     */
    async getCurrentPlan(courseId) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/agents/study-plan/current`,
            {}
        );
        return unwrap(response);
    },

    /**
     * Generate or regenerate a goal-based study plan based on exam date and topic utilities.
     * @param {string} courseId
     * @returns {Promise<{ plan: any, items: any[] }>}
     */
    async generatePlan(courseId) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/agents/study-plan/generate`,
            {},
            { timeout: PLAN_GENERATE_TIMEOUT_MS }
        );
        return unwrap(response);
    },

    /**
     * Mark an item in the active study plan as completed.
     * @param {string} courseId
     * @param {string} itemId
     * @returns {Promise<any>}
     */
    async completePlanItem(courseId, itemId) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/agents/study-plan/complete`,
            { item_id: itemId }
        );
        return unwrap(response);
    },

    async updatePlanItem(courseId, itemId, payload) {
        const body = { status: payload.status };
        if (payload.status === 'rescheduled' && payload.planned_date) {
            body.planned_date = payload.planned_date;
        }
        const response = await apiClient.patch(
            `/courses/${courseId}/ai/agents/study-plan/items/${itemId}`,
            body
        );
        return unwrap(response);
    },

    async getActivityHistory(courseId, { limit = 30 } = {}) {
        const response = await apiClient.get(
            `/courses/${courseId}/ai/activity-history`,
            { params: { limit } }
        );
        const raw = unwrap(response);
        if (Array.isArray(raw)) return raw;
        if (Array.isArray(raw?.activities)) return raw.activities;
        if (Array.isArray(raw?.items)) return raw.items;
        return [];
    },
};

export default studyPlanService;
