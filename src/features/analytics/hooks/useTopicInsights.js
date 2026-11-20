import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { topicInsightsService } from '../services/topicInsightsService';
import { topicInsightsKeys } from './topicInsightsKeys';
import { PERFORMANCE_LABELS } from '../constants';

/**
 * Hook to retrieve and compute topic statistics for a course.
 *
 * @param {string} courseId - Course UUID
 */
export function useTopicInsights(courseId) {
    const query = useQuery({
        queryKey: topicInsightsKeys.course(courseId),
        queryFn: () => topicInsightsService.getTopicStats(courseId),
        enabled: Boolean(courseId),
        staleTime: 15_000,
    });

    const data = query.data;
    const topics = useMemo(() => data?.topics ?? [], [data?.topics]);
    const courseHasFrequencyData = Boolean(data?.course_has_frequency_data);

    // Filter leaf topics (recommendations and weak counts strictly apply to leaf topics)
    const leafTopics = useMemo(() => topics.filter((t) => t.is_leaf), [topics]);

    const weakTopics = useMemo(
        () => leafTopics.filter((t) => t.performance_label === PERFORMANCE_LABELS.WEAK),
        [leafTopics]
    );

    const unpractisedTopics = useMemo(
        () => leafTopics.filter((t) => !t.attempted_questions || Number(t.attempted_questions) === 0),
        [leafTopics]
    );

    // Exam countdown information from backend view (or first topic record)
    const examDate = topics[0]?.exam_date ?? null;
    const daysToExam = topics[0]?.days_to_exam ?? null;

    return {
        data,
        topics,
        leafTopics,
        courseHasFrequencyData,
        weakCount: weakTopics.length,
        unpractisedCount: unpractisedTopics.length,
        examDate,
        daysToExam,
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useTopicInsights;
