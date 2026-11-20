import { useQuery } from '@tanstack/react-query';
import { syllabusService } from '../services/syllabus.service';
import { syllabusKeys } from './syllabusKeys';

/**
 * Fetches the flat topic array for a course from the backend.
 * Tree construction is done by consuming components via buildTopicTree().
 */
export function useTopics(courseId) {
    const query = useQuery({
        queryKey: syllabusKeys.topics(courseId),
        queryFn: () => syllabusService.getTopics(courseId),
        enabled: Boolean(courseId),
        staleTime: 30_000,
    });

    return {
        topics: query.data ?? [],
        data: query.data ?? [],
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useTopics;
