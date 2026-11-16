import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import FullPageLoader from '@/components/shared/FullPageLoader';
import ErrorState from '@/components/shared/ErrorState';
import { ROUTES, getHomeRoute } from '@/constants/routes';

/**
 * Wrap routes that need a logged-in user.
 * Pass `roles` to also restrict by role, e.g. <ProtectedRoute roles={[ROLES.ADMIN]} />.
 */
export default function ProtectedRoute({ roles }) {
    const { status, user, reason, retry } = useAuth();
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

    if (status !== 'authenticated') {
        // After an intentional logout there is nothing to come back to.
        return (
            <Navigate
                to={ROUTES.LOGIN}
                replace
                state={reason === 'logout' ? null : { from: location }}
            />
        );
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to={getHomeRoute(user.role)} replace />;
    }

    return <Outlet />;
}