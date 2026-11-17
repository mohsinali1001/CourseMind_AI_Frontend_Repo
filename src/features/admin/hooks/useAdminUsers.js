import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { adminService } from '../services/admin.service';
import { ADMIN_QUERY_KEYS } from './useAdminStats';

/**
 * Hook to retrieve paginated user directory for administrators.
 */
export function useAdminUsers(params = {}) {
    const query = useQuery({
        queryKey: ADMIN_QUERY_KEYS.users(params),
        queryFn: () => adminService.getUsers(params),
        placeholderData: keepPreviousData,
        staleTime: 30_000,
    });

    return {
        users: query.data?.items ?? [],
        meta: query.data?.meta ?? {
            page: 1,
            limit: 10,
            total: 0,
            total_pages: 1,
            has_next: false,
            has_prev: false,
        },
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useAdminUsers;
