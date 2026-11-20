import { useQuery } from '@tanstack/react-query';
import { documentService } from '../services/document.service';
import { documentKeys } from './documentKeys';

/**
 * Number of documents in a course, for the tab bar and the overview card.
 * One request for one row; the count comes from meta.total. Upload and delete
 * invalidate every documents query of the course, so this stays correct.
 */
export function useDocumentCount(courseId) {
    const query = useQuery({
        queryKey: documentKeys.count(courseId),
        queryFn: async () => (await documentService.list(courseId, { limit: 1 })).meta.total,
        enabled: Boolean(courseId),
        staleTime: 30_000,
    });

    return { count: query.data ?? null, isLoading: query.isLoading };
}

export default useDocumentCount;
