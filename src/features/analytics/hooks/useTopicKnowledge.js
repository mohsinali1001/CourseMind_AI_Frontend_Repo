import { useQuery } from '@tanstack/react-query';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Fetches detailed linked passages, past-paper questions, practice questions,
 * and mastery for a single topic in the Knowledge Map.
 */
export function useTopicKnowledge(courseId, topicId, { limit = 20 } = {}) {
    return useQuery({
        queryKey: topicInsightsKeys.topicKnowledge(courseId, topicId, limit),
        queryFn: () => priorityService.getTopicKnowledge(courseId, topicId, { limit }),
        enabled: Boolean(courseId && topicId),
        staleTime: 60 * 1000,
    });
}
