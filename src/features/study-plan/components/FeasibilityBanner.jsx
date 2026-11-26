import Button from '@/components/ui/Button';

/**
 * FeasibilityBanner - Displays a clear warning when the generated study schedule
 * exceeds the course's daily study budget, with a direct CTA to edit daily hours.
 */
export function FeasibilityBanner({ feasibility, onIncreaseHours }) {
    if (!feasibility || feasibility.is_feasible !== false) {
        return null;
    }

    const unscheduledCount = Array.isArray(feasibility.unscheduled_tasks)
        ? feasibility.unscheduled_tasks.length
        : Number(feasibility.unscheduled_tasks || 0);

    return (
        <div
            className="study-feasibility-banner mb-4"
            role="alert"
            aria-live="polite"
        >
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
                <div className="d-flex align-items-start gap-2.5 min-w-0">
                    <span className="study-feasibility-banner__icon flex-shrink-0" aria-hidden="true">
                        <i className="bi bi-exclamation-triangle-fill" />
                    </span>
                    <div className="min-w-0">
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                            <h3 className="h6 fw-bold mb-0 study-feasibility-banner__title">
                                Study Schedule Exceeds Daily Budget
                            </h3>
                            {unscheduledCount > 0 && (
                                <span className="badge rounded-pill study-feasibility-banner__pill">
                                    {unscheduledCount} {unscheduledCount === 1 ? 'unscheduled task' : 'unscheduled tasks'}
                                </span>
                            )}
                        </div>
                        {feasibility.warning && (
                            <p className="text-xs mb-0 study-feasibility-banner__message">
                                {feasibility.warning}
                            </p>
                        )}
                    </div>
                </div>

                {onIncreaseHours && (
                    <div className="flex-shrink-0 ms-auto ms-md-0">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onIncreaseHours}
                            className="study-feasibility-banner__cta d-inline-flex align-items-center gap-1.5 text-nowrap"
                        >
                            <span>Increase Daily Study Hours</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default FeasibilityBanner;
