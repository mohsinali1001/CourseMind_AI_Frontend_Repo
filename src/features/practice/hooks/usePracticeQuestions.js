import { useQuery } from '@tanstack/react-query';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';

/**
 * Fetches practice questions for a course, optionally filtered by topic.
 *
 * @param {string} courseId
 * @param {string} [topicId]
 * @param {object} [options]
 */
export function usePracticeQuestions(courseId, topicId = null, options = {}) {
    const query = useQuery({
        queryKey: practiceKeys.questions(courseId, topicId),
        queryFn: () =>
            practiceService.listQuestions(courseId, {
                topic_id: topicId || null,
                limit: 100,
            }),
        enabled: Boolean(courseId) && (options.enabled ?? true),
        staleTime: 30_000,
    });

    const questions = query.data ?? [];

    return {
        questions,
        total: questions.length,
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default usePracticeQuestions;
