import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authService } from '../services/auth.service';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Mutation hook for updating user password using recovery credentials
 * ({ token_hash, password } or { access_token, password }).
 */
export function useResetPassword(options = {}) {
    return useMutation({
        mutationFn: (payload) => authService.resetPassword(payload),
        onSuccess: (data, variables, context) => {
            toast.success('Password updated. Please log in with your new password.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            const status = error?.response?.status;
            const code = error?.response?.data?.error?.code;

            if (status === 401 || code === 'INVALID_TOKEN') {
                // Handled in component/page to display expired/invalid link state
            } else if (status === 403 || code === 'ACCOUNT_SUSPENDED') {
                toast.error('Your account has been suspended. Please contact an administrator.');
            } else if (status === 429) {
                toast.error('Too many requests. Please wait a moment and try again.');
            } else {
                toast.error(getErrorMessage(error, 'Failed to update password. Please try again.'));
            }
            options.onError?.(error, variables, context);
        },
    });
}

export default useResetPassword;
