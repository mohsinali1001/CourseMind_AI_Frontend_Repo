import Button from '@/components/ui/Button';

/**
 * StudyPlanHeader - Header for the Goal-Based Study Plan schedule view.
 */
export default function StudyPlanHeader({
    plan,
    items = [],
    examDate,
    daysToExam,
    onOpenGenerate,
    isGenerating = false,
}) {
    const totalItems = items.length;
    const completedItems = items.filter((item) => item.is_done).length;
    const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    const formattedExamDate = examDate
        ? new Date(examDate).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : null;

    return (
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 mb-4 study-plan-header">
            <div>
                <div className="d-flex align-items-center gap-2.5 mb-1.5 flex-wrap">
                    <h2 className="h4 fw-bold text-dark mb-0 letter-spacing-tight">Study Schedule</h2>
                    <span className="badge badge-soft-primary text-2xs rounded-pill px-2.5 py-1 fw-semibold d-inline-flex align-items-center gap-1.5 shadow-2xs">
                        <i className="bi bi-calendar-check text-primary" aria-hidden="true" />
                        Goal-Based Plan
                    </span>
                    {totalItems > 0 && (
                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs fw-medium px-2.5 py-1">
                            {completedItems} of {totalItems} completed ({progressPercent}%)
                        </span>
                    )}
                </div>
                <p className="text-secondary text-xs mb-0" style={{ maxWidth: '44rem', lineHeight: 1.5 }}>
                    Daily study milestones mapped from today until exam day. High-utility and weak topics
                    are prioritized earliest to ensure full syllabus coverage.
                </p>
            </div>

            <div className="d-flex align-items-center gap-2.5 flex-wrap flex-shrink-0">
                {formattedExamDate && (
                    <div className="d-flex align-items-center gap-2 px-3 py-1.5 rounded-3 bg-white border border-light-subtle shadow-2xs">
                        <i className="bi bi-calendar3 text-primary text-xs" aria-hidden="true" />
                        <span className="text-xs text-dark fw-semibold">{formattedExamDate}</span>
                        {daysToExam != null && (
                            <span className="badge badge-soft-primary text-2xs rounded-pill px-2 py-0.5 fw-medium">
                                {daysToExam}d left
                            </span>
                        )}
                    </div>
                )}

                <Button
                    variant="gradient"
                    size="sm"
                    className="text-xs px-3.5 py-2 shadow-sm d-inline-flex align-items-center gap-1.5"
                    onClick={onOpenGenerate}
                    disabled={isGenerating}
                    isLoading={isGenerating}
                >
                    <i className="bi bi-magic" aria-hidden="true" />
                    <span>{plan ? 'Regenerate Plan' : 'Generate Plan'}</span>
                </Button>
            </div>
        </div>
    );
}
