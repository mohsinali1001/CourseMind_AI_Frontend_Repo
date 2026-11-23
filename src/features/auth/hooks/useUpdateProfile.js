import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authService } from '../services/auth.service';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Hook to update authenticated user profile information (e.g. full_name, avatar_url, program, semester, preferred_language).
 * Seamlessly synchronizes updated data with the global AuthContext and invalidates related query cache.
 */
export function useUpdateProfile(options = {}) {
    const { updateUser } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => authService.updateMe(payload),
        onSuccess: (updatedUser, variables, context) => {
            updateUser?.(updatedUser);
            queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
            toast.success('Profile updated successfully');
            options.onSuccess?.(updatedUser, variables, context);
        },
        onError: (error, variables, context) => {
            const message = getErrorMessage(error, 'Failed to update profile');
            toast.error(message);
            options.onError?.(error, variables, context);
        },
    });
}

export default useUpdateProfile;
