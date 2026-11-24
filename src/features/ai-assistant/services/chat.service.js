import { apiClient, unwrap } from '@/services/apiClient';
import { CHAT_TIMEOUT_MS, CHAT_DEPTHS } from '../constants';

/**
 * AI Assistant Chat Service
 * Proxies calls to Node backend endpoint: POST /courses/:id/ai/chat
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
};

export default chatService;
