import { Button } from 'react-bootstrap';

export default function ErrorState({
    title = 'Something went wrong',
    message = 'We could not load this content. Please try again.',
    onRetry,
    retryLabel = 'Try again',
    fullPage = false,
}) {
    return (
        <div className={`error-state${fullPage ? ' error-state--fullpage' : ''}`} role="alert">
            <div className="text-center" style={{ maxWidth: '26rem' }}>
                <div className="error-state__icon">
                    <i className="bi bi-exclamation-triangle" aria-hidden="true" />
                </div>
                <h2 className="h4 mb-2">{title}</h2>
                <p className="text-secondary mb-4">{message}</p>
                {onRetry && (
                    <Button variant="white" onClick={onRetry}>
                        <i className="bi bi-arrow-clockwise me-2" aria-hidden="true" />
                        {retryLabel}
                    </Button>
                )}
            </div>
        </div>
    );
}