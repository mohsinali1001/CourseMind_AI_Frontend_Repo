import { useMutation } from '@tanstack/react-query';
import { chatService } from '../services/chat.service';

/**
 * Hook for sending a chat message to the course assistant with answer depth and style options.
 *
 * @param {string} courseId - Course ID
 * @param {object} [options] - Mutation options
 */
export function useSendMessage(courseId, options = {}) {
    return useMutation({
        mutationFn: ({ question, session_id, depth, simplify, include_examples }) =>
            chatService.sendMessage(courseId, {
                question,
                session_id,
                depth,
                simplify,
                include_examples,
            }),
        ...options,
    });
}

export default useSendMessage;
