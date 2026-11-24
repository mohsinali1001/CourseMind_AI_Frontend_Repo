import { useQuery } from '@tanstack/react-query';
import { chatService } from '../services/chat.service';
import { chatKeys } from './chatKeys';

/**
 * Hook to fetch a single chat session with its messages and stored sources.
 *
 * @param {string} courseId - Course UUID
 * @param {string|null} sessionId - Session UUID
 * @param {object} [options] - Optional TanStack Query options
 */
export function useChatSessionDetail(courseId, sessionId, options = {}) {
    return useQuery({
        queryKey: chatKeys.sessionDetail(courseId, sessionId),
        queryFn: () => chatService.getSession(courseId, sessionId),
        enabled: Boolean(courseId) && Boolean(sessionId),
        staleTime: 60_000,
        ...options,
    });
}

export default useChatSessionDetail;
