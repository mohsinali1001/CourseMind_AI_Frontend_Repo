import { useQuery } from '@tanstack/react-query';
import { documentService } from '../services/document.service';
import { documentKeys } from './documentKeys';

/**
 * Documents a later stage needs before it can run.
 *
 *   useReadyDocuments(courseId)                       chat and practice: any ready document
 *   useReadyDocuments(courseId, 'past_paper')         ready past papers only
 *   useReadyDocuments(courseId, 'past_paper', { status: 'any' })   past-paper form: ready or not
 *
 * @param {string} courseId
 * @param {'syllabus'|'lecture_material'|'past_paper'} [type]
 * @param {{ status?: 'ready'|'any', enabled?: boolean }} [options]
 */
export function useReadyDocuments(courseId, type, { status = 'ready', enabled = true } = {}) {
    const statusFilter = status === 'any' ? undefined : status;

    const query = useQuery({
        queryKey: documentKeys.ready(courseId, type, status),
        queryFn: () =>
            documentService.list(courseId, {
                document_type: type,
                status: statusFilter,
                limit: 50, // the backend's maximum page size
            }),
        enabled: Boolean(courseId) && enabled,
        staleTime: 30_000,
    });

    const documents = query.data?.items ?? [];

    return {
        documents,
        total: query.data?.meta?.total ?? 0,
        hasReady: documents.length > 0,
        isLoading: query.isLoading,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useReadyDocuments;
