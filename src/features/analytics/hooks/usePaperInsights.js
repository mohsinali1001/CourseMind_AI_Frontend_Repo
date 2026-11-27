import { useQuery } from '@tanstack/react-query';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Fetches per-topic past-paper frequency, exam years, and marks statistics.
 */
export function usePaperInsights(courseId, { enabled = true } = {}) {
    return useQuery({
        queryKey: topicInsightsKeys.paperInsights(courseId),
        queryFn: () => priorityService.getPaperInsights(courseId),
        enabled: Boolean(courseId) && enabled,
        staleTime: 60 * 1000,
    });
}
