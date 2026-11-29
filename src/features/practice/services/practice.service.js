import { apiClient, unwrap } from '@/services/apiClient';
import { GENERATE_TIMEOUT_MS } from '../constants';

function normalizeHistoryResponse(response, params) {
    const raw = response?.data?.data;
    const items = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.items)
          ? raw.items
          : Array.isArray(raw?.attempts)
            ? raw.attempts
            : Array.isArray(raw?.incorrect)
              ? raw.incorrect
              : Array.isArray(raw?.records)
                ? raw.records
                : [];

    const rawMeta = response?.data?.meta ?? raw?.meta ?? raw?.pagination;
    const total = rawMeta?.total ?? items.length;
    const limit = rawMeta?.limit ?? params?.limit ?? 15;
    const page = rawMeta?.page ?? params?.page ?? 1;
    const totalPages = rawMeta?.total_pages ?? Math.max(1, Math.ceil(total / limit));

    return {
        items,
        meta: {
            page,
            limit,
            total,
            total_pages: totalPages,
            has_next: rawMeta?.has_next ?? page < totalPages,
            has_prev: rawMeta?.has_prev ?? page > 1,
        },
    };
}

/**
 * Practice Service - Axios communication for Stage 7 and Stage F9 (Format-Aware Practice).
 * Connects to:
 * - POST /courses/:id/ai/practice/generate (legacy MCQ)
 * - POST /courses/:id/ai/practice/questions
 * - POST /courses/:id/ai/practice/sessions (legacy MCQ)
 * - POST /courses/:id/ai/practice/sessions/:sessionId/attempts (legacy MCQ)
 * - POST /courses/:id/ai/practice/formats/generate (format-aware: mcq, true_false, short_answer, long_answer)
 * - POST /courses/:id/ai/practice/formats/sessions (format-aware sessions)
 * - POST /courses/:id/ai/practice/formats/sessions/:sessionId/attempts (format-aware attempts)
 * - POST /courses/:id/ai/practice/sessions/:sessionId/report (session report)
 */
export const practiceService = {
    /**
     * Generate MCQs from a ready course document and syllabus topic (legacy MCQ endpoint).
     * @param {string} courseId
     * @param {{ topic_id: string, document_id: string, number_of_questions: number, difficulty: string, idempotency_key?: string }} payload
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
     * Generate format-aware practice questions (mcq, true_false, short_answer, long_answer).
     * @param {string} courseId
     * @param {{ topic_id: string, document_id: string, question_type: string, number_of_questions: number, difficulty: string, idempotency_key?: string }} payload
     * @returns {Promise<{ topic_id: string, document_id: string, question_type: string, difficulty: string, requested_count?: number, generated_count: number, question_ids: string[] }>}
     */
    async generateFormatQuestions(courseId, payload) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/formats/generate`,
            payload,
            { timeout: GENERATE_TIMEOUT_MS }
        );
        return unwrap(response);
    },

    /**
     * List generated questions for the course bank (without correct answers).
     * @param {string} courseId
     * @param {{ topic_id?: string | null, limit?: number }} [params]
     * @returns {Promise<Array<{ id: string, topic_id: string, source_document_id: string, question_text: string, explanation: string, difficulty: string, question_type?: string, max_marks?: number, options: Array<{ id: string, option_text: string, option_order: number }> }>>}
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
     * Start a new scored practice session from selected question IDs (legacy MCQ endpoint).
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
     * Start a format-aware practice session from selected question IDs.
     * @param {string} courseId
     * @param {{ topic_id?: string | null, question_ids: string[] }} payload
     * @returns {Promise<{ session_id: string, total_questions: number, questions: Array<{ id: string, question_text: string, question_type: string, difficulty: string, max_marks?: number, options: Array<{ id: string, option_text: string, option_order: number }> }> }>}
     */
    async startFormatSession(courseId, payload) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/formats/sessions`,
            payload
        );
        return unwrap(response);
    },

    /**
     * Submit an answer attempt for an active legacy MCQ session question.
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

    /**
     * Submit a format-aware answer attempt (objective: selected_option_id, written: response_text).
     * @param {string} courseId
     * @param {string} sessionId
     * @param {{ question_id: string, selected_option_id?: string, response_text?: string, response_time_seconds?: number | null }} payload
     * @returns {Promise<{ attempt_id: string, question_type: string, grading_status: 'graded' | 'pending_review', is_correct: boolean | null, correct_option?: { id: string, option_text: string }, explanation?: string, response_text?: string, expected_answer?: string, answer_rubric?: string[] | string, max_marks?: number, message?: string, progress: { answered: number, total: number, graded_answers: number, correct: number, accuracy_percentage: number | null, completed: boolean } }>}
     */
    async submitFormatAttempt(courseId, sessionId, payload) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/formats/sessions/${sessionId}/attempts`,
            payload
        );
        return unwrap(response);
    },

    /**
     * Get a comprehensive performance report for a practice session.
     * @param {string} courseId
     * @param {string} sessionId
     * @returns {Promise<{ session_id: string, total_questions: number, correct_answers: number, accuracy_percentage: number, attempts: Array<object>, topic_breakdown: Record<string, object>, incorrect_questions: Array<object> }>}
     */
    async getSessionReport(courseId, sessionId) {
        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/sessions/${sessionId}/report`,
            {}
        );
        return unwrap(response);
    },

    /**
     * List reviewed past-paper questions for a course, optionally filtered by topic.
     * @param {string} courseId
     * @param {{ topic_id?: string | null, limit?: number }} [params]
     * @returns {Promise<{ questions: Array<object>, total: number }>}
     */
    async getPastPaperQuestions(courseId, params = {}) {
        const queryParams = {
            limit: params.limit || 100,
        };
        if (params.topic_id) {
            queryParams.topic_id = params.topic_id;
        }

        const response = await apiClient.get(
            `/courses/${courseId}/ai/practice/past-paper/questions`,
            { params: queryParams }
        );
        return unwrap(response);
    },

    /**
     * Start a past-paper practice session from reviewed past-paper question IDs.
     * @param {string} courseId
     * @param {{ question_ids: string[], topic_id?: string | null }} payload
     * @returns {Promise<{ session_id: string, practice_type: 'past_paper', total_questions: number, questions: Array<object> }>}
     */
    async startPastPaperSession(courseId, payload) {
        const body = {
            question_ids: payload.question_ids,
        };
        if (payload.topic_id) {
            body.topic_id = payload.topic_id;
        }

        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/past-paper/sessions`,
            body
        );
        return unwrap(response);
    },

    /**
     * Submit a written answer to a past-paper question in an active session.
     * @param {string} courseId
     * @param {string} sessionId
     * @param {{ question_id: string, response_text: string, response_time_seconds?: number | null }} payload
     * @returns {Promise<{ attempt_id: string, session_id: string, question_id: string, saved: boolean, marking_status: 'needs_review', message: string, answered_questions: number, total_questions: number }>}
     */
    async submitPastPaperAttempt(courseId, sessionId, payload) {
        const body = {
            question_id: payload.question_id,
            response_text: payload.response_text,
        };
        if (payload.response_time_seconds != null) {
            body.response_time_seconds = payload.response_time_seconds;
        }

        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/past-paper/sessions/${sessionId}/attempts`,
            body
        );
        return unwrap(response);
    },

    /**
     * Start a Depth-First Search (DFS) branch practice session for a syllabus topic subtree.
     * @param {string} courseId
     * @param {string} topicId
     * @param {{ max_questions_per_topic?: number, max_total_questions?: number }} payload
     * @returns {Promise<{ session_id: string, root_topic: { id: string, title: string }, algorithm: string, total_questions: number, topic_coverage: Array<object>, questions: Array<object> }>}
     */
    async startBranchSession(courseId, topicId, payload = {}) {
        const body = {
            max_questions_per_topic: payload.max_questions_per_topic ?? 5,
            max_total_questions: payload.max_total_questions ?? 50,
        };

        const response = await apiClient.post(
            `/courses/${courseId}/ai/practice/topics/${topicId}/branch-session`,
            body
        );
        return unwrap(response);
    },

    /**
     * Fetch paginated MCQ practice attempt history for a course (Stage 11B).
     * @param {string} courseId
     * @param {{ page?: number, limit?: number }} [params]
     * @returns {Promise<{ items: Array<object>, meta: object | null }>}
     */
    async getPracticeAttempts(courseId, { page = 1, limit = 15 } = {}) {
        const response = await apiClient.get(
            `/courses/${courseId}/practice/attempts`,
            { params: { page, limit } }
        );
        return normalizeHistoryResponse(response, { page, limit });
    },

    /**
     * Fetch paginated incorrect MCQ practice attempts for a course (Stage 11B).
     * @param {string} courseId
     * @param {{ page?: number, limit?: number }} [params]
     * @returns {Promise<{ items: Array<object>, meta: object | null }>}
     */
    async getIncorrectPracticeAttempts(courseId, { page = 1, limit = 15 } = {}) {
        const response = await apiClient.get(
            `/courses/${courseId}/practice/incorrect`,
            { params: { page, limit } }
        );
        return normalizeHistoryResponse(response, { page, limit });
    },
};

export default practiceService;
