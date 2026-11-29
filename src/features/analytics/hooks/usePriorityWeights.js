import { useQuery } from '@tanstack/react-query';
import { DEFAULT_PRIORITY_WEIGHTS } from '../constants';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Fetches priority ranking weights, server defaults, and factor descriptions for a course.
 */
export function usePriorityWeights(courseId, { enabled = true } = {}) {
    return useQuery({
        queryKey: topicInsightsKeys.weights(courseId),
        queryFn: () => priorityService.getPriorityWeights(courseId),
        select: (data) => ({
            ...data,
            defaults: data?.defaults ?? DEFAULT_PRIORITY_WEIGHTS,
        }),
        enabled: Boolean(courseId) && enabled,
        staleTime: 60 * 1000,
    });
}
