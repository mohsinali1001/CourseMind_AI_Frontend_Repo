import { useQuery } from '@tanstack/react-query';
import { studyPlanService } from '../services/studyPlan.service';
import { studyPlanKeys } from './studyPlanKeys';

/**
 * useAgentDashboard - Query hook to fetch AI advisor alerts, reminders, next best action, and revision order.
 * @param {string} courseId
 * @param {object} [options]
 */
export function useAgentDashboard(courseId, options = {}) {
    const query = useQuery({
        queryKey: studyPlanKeys.advisor(courseId),
        queryFn: () => studyPlanService.getAgentDashboard(courseId),
        enabled: Boolean(courseId) && (options.enabled ?? true),
        staleTime: 60_000,
    });

    const data = query.data;

    return {
        ...query,
        data: data || null,
        dashboard: data || null,
        alerts: data?.study_alerts || [],
        study_alerts: data?.study_alerts || [],
        reminders: data?.topic_reminders || [],
        topic_reminders: data?.topic_reminders || [],
        nextAction: data?.recommended_next_action || null,
        recommended_next_action: data?.recommended_next_action || null,
        revisionOrder: data?.quick_revision_order || [],
        quick_revision_order: data?.quick_revision_order || [],
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useAgentDashboard;
