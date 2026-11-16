import { useMutation } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/features/auth/services/auth.service';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { getHomeRoute } from '@/constants/routes';

export function useLogin() {
    const { signIn } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const mutation = useMutation({
        mutationFn: async (credentials) => {
            return authService.login({
                email: credentials.email,
                password: credentials.password,
            });
        },
        onSuccess: (data) => {
            signIn({ user: data.user, session: data.session });
            toast.success(`Welcome back, ${data.user.full_name || 'student'}!`);

            const from = location.state?.from;
            const target = from?.pathname
                ? `${from.pathname}${from.search ?? ''}`
                : getHomeRoute(data.user.role);

            navigate(target, { replace: true });
        },
        onError: (error) => {
            const message = getErrorMessage(error, 'Invalid email or password combination.');
            toast.error(message, { id: 'login-error' });
        },
    });

    return {
        login: mutation.mutateAsync,
        isPending: mutation.isPending,
        error: mutation.error,
        reset: mutation.reset,
    };
}

export default useLogin;
