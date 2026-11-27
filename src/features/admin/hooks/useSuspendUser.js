import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { adminService } from '../services/admin.service';
import { ADMIN_QUERY_KEYS } from './useAdminStats';

/**
 * Suspends a user account (POST /admin/users/:id/suspend) with an optional reason.
 */
export function useSuspendUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ userId, reason }) => adminService.suspendUser(userId, { reason }),
        onSuccess: () => {
            toast.success('User account suspended');
            queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
            queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.stats });
        },
        onError: (error) => {
            toast.error(getErrorMessage(error, 'Failed to suspend user account.'));
        },
    });
}
