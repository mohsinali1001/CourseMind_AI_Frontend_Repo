import { useQuery } from '@tanstack/react-query';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';

/**
 * Fetches paginated MCQ practice attempt history for a course (Stage 11B).
 */
export function usePracticeAttempts(
    courseId,
    { page = 1, limit = 15 } = {},
    options = {},
) {
    return useQuery({
        queryKey: practiceKeys.attempts(courseId, { page, limit }),
        queryFn: () => practiceService.getPracticeAttempts(courseId, { page, limit }),
        enabled: Boolean(courseId) && (options.enabled ?? true),
        placeholderData: (prev) => prev,
    });
}

/**
 * Fetches paginated incorrect MCQ practice attempts for a course (Stage 11B).
 */
export function useIncorrectPracticeAttempts(
    courseId,
    { page = 1, limit = 15 } = {},
    options = {},
) {
    return useQuery({
        queryKey: practiceKeys.incorrect(courseId, { page, limit }),
        queryFn: () =>
            practiceService.getIncorrectPracticeAttempts(courseId, { page, limit }),
        enabled: Boolean(courseId) && (options.enabled ?? true),
        placeholderData: (prev) => prev,
    });
}
