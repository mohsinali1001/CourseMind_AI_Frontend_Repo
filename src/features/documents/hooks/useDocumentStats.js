import { useQuery } from '@tanstack/react-query';
import { documentService } from '../services/document.service';
import { documentKeys } from './documentKeys';
import { pollWhile } from '@/services/polling';

const STATUSES = ['queued', 'processing', 'ready', 'failed'];

/**
 * Counts per status for the whole course (not just the visible page).
 * The API has no counts endpoint, so this asks for one row per status and reads meta.total.
 * Total is the sum, so it also works as the document count shown on tabs and cards.
 */
async function fetchStats(courseId) {
    const results = await Promise.all(
        STATUSES.map((status) => documentService.list(courseId, { status, limit: 1 }))
    );
    const counts = Object.fromEntries(STATUSES.map((status, i) => [status, results[i].meta.total]));
    return { ...counts, total: STATUSES.reduce((sum, status) => sum + counts[status], 0) };
}

export function useDocumentStats(courseId) {
    const query = useQuery({
        queryKey: documentKeys.stats(courseId),
        queryFn: () => fetchStats(courseId),
        enabled: Boolean(courseId),
        staleTime: 0,
        refetchInterval: pollWhile((data) => (data?.queued ?? 0) + (data?.processing ?? 0) > 0),
    });

    return {
        stats: query.data ?? null,
        isLoading: query.isLoading,
        isError: query.isError,
        refetch: query.refetch,
    };
}

export default useDocumentStats;
