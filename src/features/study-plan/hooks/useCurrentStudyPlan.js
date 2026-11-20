import { useQuery } from '@tanstack/react-query';
import { studyPlanService } from '../services/studyPlan.service';
import { studyPlanKeys } from './studyPlanKeys';

/**
 * useCurrentStudyPlan - Query hook to fetch the student's active study plan.
 * @param {string} courseId
 * @param {object} [options]
 */
export function useCurrentStudyPlan(courseId, options = {}) {
    const query = useQuery({
        queryKey: studyPlanKeys.current(courseId),
        queryFn: () => studyPlanService.getCurrentPlan(courseId),
        enabled: Boolean(courseId) && (options.enabled ?? true),
        staleTime: 30_000,
    });

    const data = query.data;

    return {
        ...query,
        data: data || null,
        planData: data || null,
        plan: data?.plan || null,
        items: data?.items || [],
        hasPlan: Boolean(data?.plan),
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useCurrentStudyPlan;
