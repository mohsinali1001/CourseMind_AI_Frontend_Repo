import { useQuery } from '@tanstack/react-query';
import { adminService } from '../services/admin.service';

export const ADMIN_QUERY_KEYS = {
    stats: ['admin', 'stats'],
    users: (params) => ['admin', 'users', params],
    courses: (params) => ['admin', 'courses', params],
    jobs: ['admin', 'jobs'],
};

/**
 * Hook to retrieve aggregate platform analytics for administrators.
 */
export function useAdminStats() {
    const query = useQuery({
        queryKey: ADMIN_QUERY_KEYS.stats,
        queryFn: () => adminService.getStats(),
        staleTime: 30_000,
    });

    return {
        stats: query.data ?? {
            total_users: 0,
            total_admins: 0,
            new_users_last_7_days: 0,
            total_courses: 0,
            new_courses_last_7_days: 0,
        },
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useAdminStats;
