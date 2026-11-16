import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import ErrorState from '@/components/shared/ErrorState';

export default function RouteError() {
    const error = useRouteError();
    const isNotFound = isRouteErrorResponse(error) && error.status === 404;

    const message =
        import.meta.env.DEV && error?.message
            ? error.message
            : 'An unexpected error occurred. Reload the page and try again.';

    return (
        <ErrorState
            fullPage
            title={isNotFound ? 'Page not found' : 'This page could not be loaded'}
            message={message}
            onRetry={() => window.location.reload()}
            retryLabel="Reload page"
        />
    );
}