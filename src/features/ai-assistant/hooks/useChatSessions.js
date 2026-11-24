import { useQuery } from '@tanstack/react-query';
import { chatService } from '../services/chat.service';
import { chatKeys } from './chatKeys';

/**
 * Hook to fetch up to 30 recent chat sessions for a specific course.
 *
 * @param {string} courseId - Course UUID
 * @param {object} [options] - Optional TanStack Query options
 */
export function useChatSessions(courseId, options = {}) {
    const query = useQuery({
        queryKey: chatKeys.sessions(courseId),
        queryFn: () => chatService.listSessions(courseId),
        enabled: Boolean(courseId),
        staleTime: 30_000,
        ...options,
    });

    const sessions = Array.isArray(query.data) ? query.data : [];

    return {
        sessions,
        total: sessions.length,
        isLoading: query.isLoading,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useChatSessions;
