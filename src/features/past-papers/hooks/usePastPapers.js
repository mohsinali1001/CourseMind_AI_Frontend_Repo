import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { pastPaperService } from '../services/pastPaperService';
import { pastPaperKeys } from './pastPaperKeys';

const EMPTY_META = {
    page: 1,
    limit: 20,
    total: 0,
    total_pages: 1,
    has_next: false,
    has_prev: false,
};

/**
 * Paginated, filtered list of questions for a course.
 */
export function usePastPapers(courseId, filters = {}) {
    const query = useQuery({
        queryKey: pastPaperKeys.list(courseId, filters),
        queryFn: () => pastPaperService.list(courseId, filters),
        enabled: Boolean(courseId),
        placeholderData: keepPreviousData,
        staleTime: 10_000,
    });

    return {
        questions: query.data?.items ?? [],
        items: query.data?.items ?? [],
        data: query.data?.items ?? [],
        meta: query.data?.meta ?? EMPTY_META,
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isPlaceholderData: query.isPlaceholderData,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

/**
 * Total and status counts for the course.
 */
export function usePastPaperStats(courseId) {
    const query = useQuery({
        queryKey: pastPaperKeys.stats(courseId),
        queryFn: () => pastPaperService.getStats(courseId),
        enabled: Boolean(courseId),
        staleTime: 15_000,
    });

    return {
        stats: query.data ?? { total: 0, pending: 0, reviewed: 0, rejected: 0 },
        isLoading: query.isLoading,
        isError: query.isError,
        refetch: query.refetch,
    };
}

export default usePastPapers;
