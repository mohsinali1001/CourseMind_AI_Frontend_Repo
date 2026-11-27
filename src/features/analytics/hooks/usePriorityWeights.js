import { useQuery } from '@tanstack/react-query';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Fetches priority ranking weights and factor descriptions for a course.
 */
export function usePriorityWeights(courseId, { enabled = true } = {}) {
    return useQuery({
        queryKey: topicInsightsKeys.weights(courseId),
        queryFn: () => priorityService.getPriorityWeights(courseId),
        enabled: Boolean(courseId) && enabled,
        staleTime: 60 * 1000,
    });
}
