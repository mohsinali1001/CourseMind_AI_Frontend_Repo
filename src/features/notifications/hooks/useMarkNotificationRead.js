import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '../services/notification.service';
import { notificationKeys } from './notificationKeys';
import { getErrorMessage } from '@/utils/getErrorMessage';
import toast from 'react-hot-toast';

/**
 * useMarkNotificationRead - Mutation hook to mark an individual notification as read.
 * Implements optimistic updates with cache rollback on error.
 */
export function useMarkNotificationRead(options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => notificationService.markRead(id),
        onMutate: async (notificationId) => {
            // Cancel outgoing refetches so they don't overwrite optimistic updates
            await queryClient.cancelQueries({ queryKey: notificationKeys.all });

            // Snapshot all matching notification queries in cache
            const previousQueries = queryClient.getQueriesData({ queryKey: notificationKeys.all });

            // Optimistically update all cached notification lists
            queryClient.setQueriesData({ queryKey: notificationKeys.all }, (old) => {
                if (!old) return old;
                const currentList = Array.isArray(old.notifications) ? old.notifications : [];
                const targetItem = currentList.find((item) => item.id === notificationId);

                // Only decrement unread count if the target item was previously unread
                const wasUnread = targetItem ? !targetItem.is_read : false;

                return {
                    ...old,
                    unread_count: wasUnread
                        ? Math.max(0, (old.unread_count || 0) - 1)
                        : (old.unread_count || 0),
                    notifications: currentList.map((item) =>
                        item.id === notificationId
                            ? {
                                  ...item,
                                  is_read: true,
                                  read_at: item.read_at || new Date().toISOString(),
                              }
                            : item
                    ),
                };
            });

            return { previousQueries };
        },
        onError: (err, notificationId, context) => {
            // Roll back cache to original state if mutation fails
            if (context?.previousQueries) {
                context.previousQueries.forEach(([queryKey, previousData]) => {
                    queryClient.setQueryData(queryKey, previousData);
                });
            }
            const message = getErrorMessage(err, 'Failed to update notification');
            toast.error(message);
            options.onError?.(err, notificationId, context);
        },
        onSettled: (data, error, variables, context) => {
            // Invalidate queries to reconcile with backend state
            queryClient.invalidateQueries({ queryKey: notificationKeys.all });
            options.onSettled?.(data, error, variables, context);
        },
        onSuccess: (data, variables, context) => {
            options.onSuccess?.(data, variables, context);
        },
    });
}

export default useMarkNotificationRead;
