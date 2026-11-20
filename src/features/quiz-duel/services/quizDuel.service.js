import { apiClient, unwrap } from '@/services/apiClient';

/**
 * Quiz Duel Service (Stage 9)
 * Connects to:
 * - POST /courses/:id/ai/quiz-duel/start
 * - POST /courses/:id/ai/quiz-duel/answer
 */
export const quizDuelService = {
    /**
     * Start a new Quiz Duel game for a selected syllabus topic.
     * @param {string} courseId
     * @param {string} topicId
     * @returns {Promise<{ game_id: string, board: string[], status: string, question: { id: string, question_text: string, options: Array<{ id: string, option_text: string, option_order: number }> }, instructions: string }>}
     */
    async startDuel(courseId, topicId) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/quiz-duel/start`,
            { topic_id: topicId }
        );
        return unwrap(response);
    },

    /**
     * Submit an answer for the current question to claim a board cell.
     * @param {string} courseId
     * @param {{ game_id: string, question_id: string, selected_option_id: string, position: number }} payload
     * @returns {Promise<{ game_id: string, board: string[], is_correct: boolean, correct_option: string | null, explanation: string, ai_algorithm: string, ai_move: number | null, status: string, winner: string | null, next_question: { id: string, question_text: string, options: any[] } | null }>}
     */
    async submitAnswer(courseId, payload) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/quiz-duel/answer`,
            payload
        );
        return unwrap(response);
    },
};

export default quizDuelService;
