import { useQuery } from '@tanstack/react-query';
import { documentService } from '../services/document.service';
import { documentKeys } from './documentKeys';
import { isActiveStatus } from '../constants';
import { pollWhile } from '@/services/polling';

const EMPTY_META = { page: 1, limit: 10, total: 0, total_pages: 1, has_next: false, has_prev: false };

/**
 * Paginated, filtered documents of one course.
 * Polls every few seconds while any document on the page is queued or processing,
 * then stops by itself. TanStack pauses polling while the browser tab is hidden.
 *
 * @param {string} courseId
 * @param {{ page?: number, limit?: number, search?: string, document_type?: string, status?: string }} filters
 */
export function useDocuments(courseId, filters = {}) {
    const query = useQuery({
        queryKey: documentKeys.list(courseId, filters),
        queryFn: () => documentService.list(courseId, filters),
        enabled: Boolean(courseId),
        staleTime: 0, // statuses change on their own, so always refresh when the tab opens
        // Keep the old page while the next one loads, but never another course's rows.
        placeholderData: (previous, previousQuery) =>
            previousQuery?.queryKey?.[1] === courseId ? previous : undefined,
        refetchInterval: pollWhile((data) => data?.items?.some((doc) => isActiveStatus(doc.status))),
    });

    return {
        documents: query.data?.items ?? [],
        meta: query.data?.meta ?? EMPTY_META,
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isPlaceholderData: query.isPlaceholderData,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useDocuments;
