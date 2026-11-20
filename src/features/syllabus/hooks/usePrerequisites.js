import { useQuery } from '@tanstack/react-query';
import { syllabusService } from '../services/syllabus.service';
import { syllabusKeys } from './syllabusKeys';

/**
 * Fetches all prerequisite edges for a course.
 * Cache once; derive both "Requires" and "Required By" from this list.
 */
export function usePrerequisites(courseId) {
    const query = useQuery({
        queryKey: syllabusKeys.prerequisites(courseId),
        queryFn: () => syllabusService.getPrerequisites(courseId),
        enabled: Boolean(courseId),
        staleTime: 30_000,
    });

    return {
        prerequisites: query.data ?? [],
        data: query.data ?? [],
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default usePrerequisites;
