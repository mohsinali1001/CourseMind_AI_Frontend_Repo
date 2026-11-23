import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authService } from '../services/auth.service';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ROUTES } from '@/constants/routes';

/**
 * Hook to permanently delete the authenticated user account and all associated data.
 * On success, clears local session and query cache and redirects to the landing page.
 * On 503, retains the session and shows the backend error message so the user can retry.
 */
export function useDeleteAccount(options = {}) {
    const { clearSession, signOut } = useAuth();
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation({
        mutationFn: () => authService.deleteAccount(),
        onSuccess: (data, variables, context) => {
            // Safely clear session & query cache
            if (typeof clearSession === 'function') {
                clearSession();
            } else if (typeof signOut === 'function') {
                signOut();
            }
            queryClient.clear();

            toast.success(
                data?.message || 'Account and associated data deleted successfully.'
            );
            navigate(ROUTES.LANDING, { replace: true });
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            const status = error?.response?.status;
            let message = 'Failed to delete account. Please try again.';

            if (status === 503) {
                message =
                    error?.response?.data?.error?.message ||
                    'Could not delete all stored files. Please try again.';
            } else {
                message = getErrorMessage(error, message);
            }

            toast.error(message);
            options.onError?.(error, variables, context);
        },
    });
}

export default useDeleteAccount;
