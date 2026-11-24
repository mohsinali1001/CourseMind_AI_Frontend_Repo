import { apiClient, unwrap } from '@/services/apiClient';
import { CHAT_TIMEOUT_MS, CHAT_DEPTHS } from '../constants';

/**
 * AI Assistant Chat Service
 * Proxies calls to Node backend endpoints:
 *   POST /courses/:id/ai/chat
 *   GET  /courses/:id/ai/chat/sessions
 *   GET  /courses/:id/ai/chat/sessions/:sessionId
 */
export const chatService = {
    /**
     * Send a question to the course AI assistant with answer depth, simplify, and example controls.
     *
     * @param {string} courseId - The course UUID
     * @param {{
     *   question: string,
     *   session_id?: string | null,
     *   depth?: 'short' | 'detailed' | 'step_by_step',
     *   simplify?: boolean,
     *   include_examples?: boolean
     * }} payload
     * @returns {Promise<{
     *   session_id: string,
     *   message_id: string,
     *   answer: string,
     *   depth: string,
     *   simplified: boolean,
     *   include_examples: boolean,
     *   evidence_strength: 'strong' | 'partial' | 'insufficient',
     *   insufficient_evidence: boolean,
     *   contains_ai_examples: boolean,
     *   ai_examples: string[],
     *   sources: Array<{
     *     rank: number,
     *     document_id: string,
     *     document_title: string,
     *     page_start: number,
     *     page_end: number,
     *     similarity: number,
     *     excerpt: string
     *   }>
     * }>}
     */
    async sendMessage(
        courseId,
        {
            question,
            session_id = null,
            depth = CHAT_DEPTHS.DETAILED,
            simplify = false,
            include_examples = false,
        }
    ) {
        const body = {
            question: question.trim(),
            depth: depth || CHAT_DEPTHS.DETAILED,
            simplify: Boolean(simplify),
            include_examples: Boolean(include_examples),
        };

        if (session_id) {
            body.session_id = session_id;
        }

        const response = await apiClient.post(`/courses/${courseId}/ai/chat`, body, {
            timeout: CHAT_TIMEOUT_MS,
        });

        return unwrap(response);
    },

    /**
     * List recent chat sessions for a course (up to 30 sessions).
     *
     * @param {string} courseId - The course UUID
     * @returns {Promise<Array<{
     *   id: string,
     *   course_id: string,
     *   user_id: string,
     *   title: string,
     *   created_at: string,
     *   updated_at: string
     * }>>}
     */
    async listSessions(courseId) {
        const response = await apiClient.get(`/courses/${courseId}/ai/chat/sessions`);
        return unwrap(response);
    },

    /**
     * Get a specific chat session with its full message history and stored sources.
     *
     * @param {string} courseId - The course UUID
     * @param {string} sessionId - The chat session UUID
     * @returns {Promise<{
     *   session: {
     *     id: string,
     *     course_id: string,
     *     user_id: string,
     *     title: string,
     *     created_at: string,
     *     updated_at: string
     *   },
     *   messages: Array<{
     *     id: string,
     *     session_id: string,
     *     user_id: string,
     *     role: 'user' | 'assistant',
     *     content: string,
     *     model_name: string | null,
     *     insufficient_evidence: boolean,
     *     depth_mode: string | null,
     *     evidence_strength: string | null,
     *     created_at: string,
     *     sources?: Array<{
     *       document_id: string,
     *       page_number: number,
     *       source_rank: number,
     *       excerpt: string
     *     }>
     *   }>
     * }>}
     */
    async getSession(courseId, sessionId) {
        const response = await apiClient.get(`/courses/${courseId}/ai/chat/sessions/${sessionId}`);
        return unwrap(response);
    },
};

export default chatService;
