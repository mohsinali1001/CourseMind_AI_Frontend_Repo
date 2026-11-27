import { useQuery } from '@tanstack/react-query';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Fetches AI-ranked lecture passage suggestions for a syllabus topic.
 */
export function useMaterialSuggestions(courseId, topicId, { limit = 20 } = {}) {
    return useQuery({
        queryKey: topicInsightsKeys.materialSuggestions(courseId, topicId, limit),
        queryFn: () => priorityService.getMaterialSuggestions(courseId, topicId, { limit }),
        enabled: Boolean(courseId && topicId),
        staleTime: 60 * 1000,
        select: (raw) => {
            const suggestions = Array.isArray(raw)
                ? raw
                : Array.isArray(raw?.suggestions)
                    ? raw.suggestions
                    : Array.isArray(raw?.items)
                        ? raw.items
                        : [];

            return {
                suggestions,
                threshold: raw?.threshold ?? null,
            };
        },
    });
}
