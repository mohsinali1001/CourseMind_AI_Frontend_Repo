import { useMutation } from '@tanstack/react-query';
import { chatService } from '../services/chat.service';

/**
 * Hook for sending a chat message to the course assistant.
 *
 * @param {string} courseId - Course ID
 * @param {object} [options] - Mutation options
 */
export function useSendMessage(courseId, options = {}) {
    return useMutation({
        mutationFn: ({ question, session_id }) =>
            chatService.sendMessage(courseId, { question, session_id }),
        ...options,
    });
}

export default useSendMessage;
