import { useQuery } from '@tanstack/react-query';
import { courseService } from '../services/course.service';
import { COURSE_QUERY_KEYS } from './useCourses';

/**
 * Hook to retrieve a single course by its ID.
 */
export function useCourse(id) {
    const query = useQuery({
        queryKey: COURSE_QUERY_KEYS.detail(id),
        queryFn: () => courseService.getCourseById(id),
        enabled: Boolean(id),
    });

    return {
        course: query.data ?? null,
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useCourse;
