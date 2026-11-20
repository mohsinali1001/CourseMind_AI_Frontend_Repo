import { apiClient, unwrap } from '@/services/apiClient';
import { CHAT_TIMEOUT_MS } from '../constants';

/**
 * AI Assistant Chat Service
 * Proxies calls to Node backend endpoint: POST /courses/:id/ai/chat
 */
export const chatService = {
    /**
     * Send a question to the course AI assistant.
     *
     * @param {string} courseId - The course UUID
     * @param {{ question: string, session_id?: string | null }} payload
     * @returns {Promise<{
     *   session_id: string,
     *   message_id: string,
     *   answer: string,
     *   insufficient_evidence: boolean,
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
    async sendMessage(courseId, { question, session_id = null }) {
        const body = {
            question: question.trim(),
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
