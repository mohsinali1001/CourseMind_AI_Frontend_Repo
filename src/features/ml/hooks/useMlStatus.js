import { useQuery } from '@tanstack/react-query';
import { mlService } from '../services/ml.service';
import { mlKeys } from './mlKeys';

/**
 * Fetches topic classifier status, training readiness, and version history for a course.
 */
export function useMlStatus(courseId, { enabled = true } = {}) {
    return useQuery({
        queryKey: mlKeys.topicClassifierStatus(courseId),
        queryFn: () => mlService.getTopicClassifierStatus(courseId),
        enabled: Boolean(courseId) && enabled,
        staleTime: 60 * 1000,
    });
}
