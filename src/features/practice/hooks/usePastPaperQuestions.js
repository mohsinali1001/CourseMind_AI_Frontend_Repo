import { useQuery } from '@tanstack/react-query';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';
import { MAX_PAST_PAPER_LIMIT } from '../constants';

/**
 * Fetches reviewed past-paper questions for a course, optionally filtered by topic.
 *
 * @param {string} courseId
 * @param {string|null} [topicId]
 * @param {object} [options]
 */
export function usePastPaperQuestions(courseId, topicId = null, options = {}) {
    const query = useQuery({
        queryKey: practiceKeys.pastPaperQuestions(courseId, topicId),
        queryFn: () =>
            practiceService.getPastPaperQuestions(courseId, {
                topic_id: topicId || null,
                limit: options.limit || MAX_PAST_PAPER_LIMIT,
            }),
        enabled: Boolean(courseId) && (options.enabled ?? true),
        staleTime: 30_000,
    });

    const questions = query.data?.questions ?? [];
    const total = query.data?.total ?? questions.length;

    return {
        questions,
        total,
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default usePastPaperQuestions;
