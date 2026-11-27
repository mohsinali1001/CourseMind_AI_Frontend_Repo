import { useQuery } from '@tanstack/react-query';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * usePriority - Fetches multi-factor priority ranking and weights for a course.
 * @param {string} courseId
 * @param {{ enabled?: boolean }} [options]
 */
export function usePriority(courseId, { enabled = true } = {}) {
    return useQuery({
        queryKey: topicInsightsKeys.priority(courseId),
        queryFn: () => priorityService.getPriority(courseId),
        enabled: Boolean(courseId) && enabled,
        staleTime: 30_000,
    });
}

export default usePriority;
