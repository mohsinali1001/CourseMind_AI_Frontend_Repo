import { useQuery } from '@tanstack/react-query';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Fetches prioritized curriculum and preparation gaps for a course.
 */
export function useGaps(courseId, { enabled = true } = {}) {
    return useQuery({
        queryKey: topicInsightsKeys.gaps(courseId),
        queryFn: () => priorityService.getGaps(courseId),
        enabled: Boolean(courseId) && enabled,
        staleTime: 60 * 1000,
    });
}
