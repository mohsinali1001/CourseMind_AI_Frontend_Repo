import { useQuery } from '@tanstack/react-query';
import { mlService } from '../services/ml.service';
import { mlKeys } from './mlKeys';

/**
 * Fetches per-topic learning-pattern assignments for a student in a course.
 */
export function useLearningPatterns(courseId, { enabled = true } = {}) {
    return useQuery({
        queryKey: mlKeys.learningPatterns(courseId),
        queryFn: () => mlService.getLearningPatterns(courseId),
        enabled: Boolean(courseId) && enabled,
        staleTime: 60 * 1000,
    });
}
