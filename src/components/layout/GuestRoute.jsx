import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import FullPageLoader from '@/components/shared/FullPageLoader';
import ErrorState from '@/components/shared/ErrorState';
import { getHomeRoute } from '@/constants/routes';

/**
 * For login and sign-up. Logged-in users are sent onward: back to the page
 * they were trying to open, or to the dashboard for their role.
 */
export default function GuestRoute() {
    const { status, user, retry } = useAuth();
    const location = useLocation();

    if (status === 'loading') return <FullPageLoader />;

    if (status === 'error') {
        return (
            <ErrorState
                fullPage
                title="Can't reach CourseMind"
                message="We couldn't verify your session. Check your connection and try again."
                onRetry={retry}
            />
        );
    }

    if (status === 'authenticated') {
        const from = location.state?.from;
        const target = from?.pathname
            ? `${from.pathname}${from.search ?? ''}`
            : getHomeRoute(user.role);
        return <Navigate to={target} replace />;
    }

    return <Outlet />;
}