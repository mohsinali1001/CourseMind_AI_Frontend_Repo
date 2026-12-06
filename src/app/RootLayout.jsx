import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ROUTES } from '@/constants/routes';
import { isRecoveryHash } from '@/features/auth/utils/recoveryLink';

/**
 * Top-level route layout that catches Supabase recovery hash fragments landing on
 * "/" or any non-reset route and redirects to /forgot-password without affecting login.
 */
export default function RootLayout() {
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const rawHash =
            location.hash ||
            (typeof window !== 'undefined' ? window.location.hash : '');

        if (location.pathname !== ROUTES.RESET_PASSWORD && isRecoveryHash(rawHash)) {
            if (typeof window !== 'undefined' && window.location.hash) {
                window.history.replaceState(
                    null,
                    '',
                    `${window.location.pathname}${window.location.search}`
                );
            }
            toast.error('Reset link was opened on the wrong page. Request a new one.', {
                id: 'recovery-hash-wrong-page',
            });
            navigate(ROUTES.FORGOT_PASSWORD, { replace: true });
        }
    }, [location.pathname, location.hash, navigate]);

    return <Outlet />;
}
