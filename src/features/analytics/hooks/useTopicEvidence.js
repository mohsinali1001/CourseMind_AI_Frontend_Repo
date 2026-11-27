import { useQuery } from '@tanstack/react-query';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Fetches grounded past-paper question evidence for a single syllabus topic.
 */
export function useTopicEvidence(courseId, topicId) {
    return useQuery({
        queryKey: topicInsightsKeys.evidence(courseId, topicId),
        queryFn: () => priorityService.getTopicEvidence(courseId, topicId),
        enabled: Boolean(courseId && topicId),
        staleTime: 60 * 1000,
    });
}
