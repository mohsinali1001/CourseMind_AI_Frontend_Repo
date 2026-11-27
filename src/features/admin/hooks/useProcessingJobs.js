import { useQuery } from '@tanstack/react-query';
import { adminService } from '../services/admin.service';
import { ADMIN_QUERY_KEYS } from './useAdminStats';

/**
 * Polls GET /admin/jobs every 30s while the tab is visible so administrators
 * can monitor queue depth and recent processing failures without manual reloads.
 */
export function useProcessingJobs() {
    const query = useQuery({
        queryKey: ADMIN_QUERY_KEYS.jobs,
        queryFn: () => adminService.getProcessingJobs(),
        refetchInterval: 30_000,
        refetchIntervalInBackground: false,
        retry: 1,
    });

    return {
        queue: query.data?.queue ?? null,
        recentFailures: query.data?.recent_failures ?? [],
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
        dataUpdatedAt: query.dataUpdatedAt,
    };
}

export default useProcessingJobs;
