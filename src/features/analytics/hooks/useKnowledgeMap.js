import { useQuery } from '@tanstack/react-query';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Fetches the consolidated course curriculum knowledge map.
 */
export function useKnowledgeMap(courseId, { enabled = true } = {}) {
    return useQuery({
        queryKey: topicInsightsKeys.knowledgeMap(courseId),
        queryFn: () => priorityService.getKnowledgeMap(courseId),
        enabled: Boolean(courseId) && enabled,
        staleTime: 60 * 1000,
    });
}
