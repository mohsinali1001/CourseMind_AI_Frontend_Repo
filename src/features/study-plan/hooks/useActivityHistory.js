import { useQuery } from '@tanstack/react-query';
import { studyPlanService } from '../services/studyPlan.service';
import { studyPlanKeys } from './studyPlanKeys';

/**
 * useActivityHistory - Fetches the merged study activity timeline
 * (practice sessions + completed study-plan tasks, newest first).
 *
 * @param {string} courseId
 * @param {{ limit?: number, enabled?: boolean }} [options]
 */
export function useActivityHistory(courseId, { limit = 30, enabled = true } = {}) {
    return useQuery({
        queryKey: studyPlanKeys.activity(courseId, limit),
        queryFn: () => studyPlanService.getActivityHistory(courseId, { limit }),
        enabled: Boolean(courseId) && enabled,
        staleTime: 30_000,
    });
}

export default useActivityHistory;
