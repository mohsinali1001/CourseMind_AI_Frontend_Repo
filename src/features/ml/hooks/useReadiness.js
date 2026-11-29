import { useQuery } from '@tanstack/react-query';
import { mlService } from '../services/ml.service';
import { mlKeys } from './mlKeys';

/**
 * Fetches per-topic readiness predictions for a student in a course.
 */
export function useReadiness(courseId, { difficulty = 'medium', enabled = true } = {}) {
    return useQuery({
        queryKey: mlKeys.readiness(courseId, difficulty),
        queryFn: () => mlService.getStudentReadiness(courseId, { difficulty }),
        enabled: Boolean(courseId) && enabled,
        staleTime: 60 * 1000,
    });
}
