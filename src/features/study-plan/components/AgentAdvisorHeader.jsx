import Button from '@/components/ui/Button';

/**
 * AgentAdvisorHeader - Header strip for the AI Study Advisor (Stage 8A).
 */
export default function AgentAdvisorHeader({
    onRefresh,
    isFetching = false,
    alertsCount = 0,
}) {
    return (
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 mb-4 advisor-header">
            <div>
                <div className="d-flex align-items-center gap-2.5 mb-1.5 flex-wrap">
                    <h2 className="h4 fw-bold text-dark mb-0 letter-spacing-tight">AI Study Advisor</h2>
                    <span className="badge badge-soft-primary text-2xs rounded-pill px-2.5 py-1 fw-semibold d-inline-flex align-items-center gap-1.5 shadow-2xs">
                        <i className="bi bi-robot text-primary" aria-hidden="true" />
                        Autonomous Agents
                    </span>
                    {alertsCount > 0 && (
                        <span className="badge badge-soft-danger text-2xs rounded-pill px-2.5 py-1 fw-semibold d-inline-flex align-items-center gap-1">
                            <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
                            {alertsCount} {alertsCount === 1 ? 'Alert' : 'Alerts'}
                        </span>
                    )}
                </div>
                <p className="text-secondary text-xs mb-0" style={{ maxWidth: '44rem', lineHeight: 1.5 }}>
                    Personalized academic recommendations computed by Simple Reflex, Model-Based, and
                    Utility-Based AI agents using your performance and exam urgency.
                </p>
            </div>

            <div className="d-flex align-items-center gap-2.5 flex-shrink-0">
                <Button
                    variant="white"
                    size="sm"
                    className="border border-light-subtle text-xs shadow-2xs text-nowrap d-inline-flex align-items-center gap-1.5 px-3 py-1.5"
                    onClick={onRefresh}
                    disabled={isFetching}
                    title="Refresh agent advisor recommendations"
                >
                    <i
                        className={`bi bi-arrow-clockwise text-primary ${isFetching ? 'spin' : ''}`}
                        aria-hidden="true"
                    />
                    <span>{isFetching ? 'Refreshing...' : 'Refresh Advisor'}</span>
                </Button>
            </div>
        </div>
    );
}
