import { useQuery } from '@tanstack/react-query';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Fetches curriculum material coverage per syllabus topic.
 */
export function useCoverage(courseId, { enabled = true } = {}) {
    return useQuery({
        queryKey: topicInsightsKeys.coverage(courseId),
        queryFn: () => priorityService.getCoverage(courseId),
        enabled: Boolean(courseId) && enabled,
        staleTime: 60 * 1000,
    });
}
