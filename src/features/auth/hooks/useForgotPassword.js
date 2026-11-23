import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authService } from '../services/auth.service';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Mutation hook for requesting a password reset recovery link.
 */
export function useForgotPassword(options = {}) {
    return useMutation({
        mutationFn: (email) => authService.forgotPassword(email),
        onSuccess: (data, variables, context) => {
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            const status = error?.response?.status;
            if (status === 429) {
                toast.error('Too many requests. Please wait a moment and try again.');
            } else {
                toast.error(getErrorMessage(error, 'Unable to send password reset link. Please try again.'));
            }
            options.onError?.(error, variables, context);
        },
    });
}

export default useForgotPassword;
