import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/features/auth/services/auth.service';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { ROUTES, getHomeRoute } from '@/constants/routes';

export function useRegister() {
    const { signIn } = useAuth();
    const navigate = useNavigate();

    const mutation = useMutation({
        mutationFn: async (formData) => {
            // Strictly exclude confirm_password from backend payload!
            return authService.register({
                full_name: formData.full_name,
                email: formData.email,
                password: formData.password,
            });
        },
        onSuccess: (data) => {
            if (data.session) {
                signIn({ user: data.user, session: data.session });
                toast.success(`Welcome to CourseMind AI, ${data.user.full_name}!`);
                navigate(getHomeRoute(data.user.role), { replace: true });
            } else {
                toast.success(
                    'Account created! Please check your email to verify your account before logging in.',
                    { duration: 6000 }
                );
                navigate(ROUTES.LOGIN, {
                    state: { registeredEmail: data.user.email },
                    replace: true,
                });
            }
        },
        onError: (error) => {
            const message = getErrorMessage(
                error,
                'Registration failed. Please check your information and try again.'
            );
            toast.error(message, { id: 'register-error' });
        },
    });

    return {
        register: mutation.mutateAsync,
        isPending: mutation.isPending,
        error: mutation.error,
        reset: mutation.reset,
    };
}

export default useRegister;
