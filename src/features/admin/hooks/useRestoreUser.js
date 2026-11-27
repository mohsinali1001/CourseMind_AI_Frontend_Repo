import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { adminService } from '../services/admin.service';
import { ADMIN_QUERY_KEYS } from './useAdminStats';

/**
 * Restores a suspended user account (POST /admin/users/:id/restore).
 */
export function useRestoreUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (userId) => adminService.restoreUser(userId),
        onSuccess: () => {
            toast.success('User account restored');
            queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
            queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.stats });
        },
        onError: (error) => {
            toast.error(getErrorMessage(error, 'Failed to restore user account.'));
        },
    });
}
