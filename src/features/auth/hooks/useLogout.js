import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

export function useLogout() {
    const { signOut } = useAuth();
    const navigate = useNavigate();

    const mutation = useMutation({
        mutationFn: async () => {
            await signOut();
        },
        onSuccess: () => {
            toast.success('Logged out successfully.');
            navigate(ROUTES.LOGIN, { replace: true });
        },
        onError: () => {
            // Even if backend revocation fails, local state is reset safely
            navigate(ROUTES.LOGIN, { replace: true });
        },
    });

    return {
        logout: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}

export default useLogout;
