import { apiClient, unwrap } from '@/services/apiClient';
import { GENERATE_TIMEOUT_MS } from '../constants';

/**
 * Practice Service - Axios communication for Stage 7.
 * Connects to:
 * - POST /courses/:id/ai/practice/generate
 * - POST /courses/:id/ai/practice/questions
 * - POST /courses/:id/ai/practice/sessions
 * - POST /courses/:id/ai/practice/sessions/:sessionId/attempts
 */
export const practiceService = {
    /**
     * Generate MCQs from a ready course document and syllabus topic.
     * @param {string} courseId
     * @param {{ topic_id: string, document_id: string, number_of_questions: number, difficulty: string }} payload
     * @returns {Promise<{ topic_id: string, document_id: string, generated_count: number, question_ids: string[] }>}
     */
    async generateQuestions(courseId, payload) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/generate`,
            payload,
            { timeout: GENERATE_TIMEOUT_MS }
        );
        return unwrap(response);
    },

    /**
     * List generated questions for the course bank (without correct answers).
     * @param {string} courseId
     * @param {{ topic_id?: string | null, limit?: number }} [params]
     * @returns {Promise<Array<{ id: string, topic_id: string, source_document_id: string, question_text: string, explanation: string, difficulty: string, options: Array<{ id: string, option_text: string, option_order: number }> }>>}
     */
    async listQuestions(courseId, params = {}) {
        const body = {
            limit: params.limit || 50,
        };
        if (params.topic_id) {
            body.topic_id = params.topic_id;
        }

        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/questions`,
            body
        );
        return unwrap(response);
    },

    /**
     * Start a new scored practice session from selected question IDs.
     * @param {string} courseId
     * @param {{ topic_id?: string | null, question_ids: string[] }} payload
     * @returns {Promise<{ session_id: string, total_questions: number, questions: Array<{ id: string, question_text: string, difficulty: string, options: Array<{ id: string, option_text: string, option_order: number }> }> }>}
     */
    async startSession(courseId, payload) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/sessions`,
            payload
        );
        return unwrap(response);
    },

    /**
     * Submit an answer attempt for an active session question.
     * @param {string} courseId
     * @param {string} sessionId
     * @param {{ question_id: string, selected_option_id: string, response_time_seconds?: number | null }} payload
     * @returns {Promise<{ attempt_id: string, is_correct: boolean, correct_option: { id: string, option_text: string }, explanation: string, progress: { answered: number, total: number, correct: number, accuracy_percentage: number, completed: boolean } }>}
     */
    async submitAttempt(courseId, sessionId, payload) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/sessions/${sessionId}/attempts`,
            payload
        );
        return unwrap(response);
    },
};

export default practiceService;
