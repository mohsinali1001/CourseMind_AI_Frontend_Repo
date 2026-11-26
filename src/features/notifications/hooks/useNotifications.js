import { useQuery } from '@tanstack/react-query';
import { notificationService } from '../services/notification.service';
import { notificationKeys } from './notificationKeys';

const DEFAULT_POLL_INTERVAL_MS = 30_000;

/**
 * useNotifications - Fetches latest notifications with 30s visible-tab polling.
 *
 * @param {object} [options]
 * @param {number} [options.limit=30]
 * @param {boolean} [options.enabled=true]
 */
export function useNotifications(options = {}) {
    const limit = options.limit || 30;
    const enabled = options.enabled ?? true;

    const query = useQuery({
        queryKey: notificationKeys.list(limit),
        queryFn: () => notificationService.getNotifications({ limit }),
        enabled,
        staleTime: 15_000,
        retry: 1,
        // Stop polling on error to prevent uncontrolled request floods
        refetchInterval: (q) => (q.state.status === 'error' ? false : DEFAULT_POLL_INTERVAL_MS),
        refetchIntervalInBackground: false,
    });

    const data = query.data;

    return {
        ...query,
        data: data || null,
        notifications: data?.notifications || [],
        unreadCount: data?.unreadCount ?? data?.unread_count ?? 0,
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,
        refetch: query.refetch,
    };
}

export default useNotifications;
