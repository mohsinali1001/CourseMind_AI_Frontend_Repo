import { useQuery } from '@tanstack/react-query';
import { mlService } from '../services/ml.service';
import { mlKeys } from './mlKeys';

/**
 * Fetches difficulty predictor status, label counts, and version history for a course.
 */
export function useDifficultyStatus(courseId, { enabled = true } = {}) {
    return useQuery({
        queryKey: mlKeys.difficultyStatus(courseId),
        queryFn: () => mlService.getDifficultyStatus(courseId),
        enabled: Boolean(courseId) && enabled,
        staleTime: 60 * 1000,
    });
}
