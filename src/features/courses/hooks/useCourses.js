import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { courseService } from '../services/course.service';

export const COURSE_QUERY_KEYS = {
    all: ['courses'],
    list: (params) => ['courses', 'list', params],
    detail: (id) => ['courses', 'detail', id],
    dashboard: (courseId) => [...COURSE_QUERY_KEYS.all, 'dashboard', courseId],
};

/**
 * Hook to retrieve paginated and filtered course listings.
 * Employs keepPreviousData for smooth pagination and debounced search transitions.
 */
export function useCourses(params = {}, options = {}) {
    const query = useQuery({
        queryKey: COURSE_QUERY_KEYS.list(params),
        queryFn: () => courseService.getCourses(params),
        placeholderData: keepPreviousData,
        enabled: options.enabled ?? true,
    });

    return {
        courses: query.data?.items ?? [],
        meta: query.data?.meta ?? {
            page: 1,
            limit: 10,
            total: 0,
            total_pages: 1,
            has_next: false,
            has_prev: false,
        },
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useCourses;
