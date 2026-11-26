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
    const completedItems = items.filter((item) => item.is_done || item.status === 'done').length;
    const remainingItems = Math.max(0, totalItems - completedItems);
    const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    const formattedExamDate = examDate
        ? new Date(examDate).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : 'Not set';

    return (
        <div className="study-schedule-summary-card mb-4">
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3">
                <div className="min-w-0">
                    <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                        <h2 className="h6 fw-bold text-dark mb-0">Study Schedule</h2>
                        <span className="study-header-pill study-header-pill--primary">
                            <i className="bi bi-calendar-check" aria-hidden="true" />
                            <span>Goal-Based Plan</span>
                        </span>
                    </div>
                    <p className="text-secondary text-xs mb-0">
                        Daily study milestones mapped from today until exam day.
                    </p>
                </div>

                {onOpenGenerate && (
                    <button
                        type="button"
                        className="study-header-btn study-header-btn--primary flex-shrink-0"
                        onClick={onOpenGenerate}
                        disabled={isGenerating}
                    >
                        <i className="bi bi-magic" aria-hidden="true" />
                        <span>{plan ? 'Regenerate Plan' : 'Generate Plan'}</span>
                    </button>
                )}
            </div>

            <div className="study-schedule-metrics-grid mb-3">
                <div className="study-schedule-metric">
                    <div className="study-schedule-metric__label">Completed</div>
                    <div className="study-schedule-metric__value">
                        <span>{completedItems} / {totalItems}</span>
                        <span className="study-schedule-metric__unit">topics</span>
                    </div>
                </div>
                <div className="study-schedule-metric">
                    <div className="study-schedule-metric__label">Progress</div>
                    <div className="study-schedule-metric__value">
                        <span>{progressPercent}%</span>
                        <span className="study-schedule-metric__unit">progress</span>
                    </div>
                </div>
                <div className="study-schedule-metric">
                    <div className="study-schedule-metric__label">Remaining</div>
                    <div className="study-schedule-metric__value">
                        <span>{remainingItems}</span>
                        <span className="study-schedule-metric__unit">
                            {remainingItems === 1 ? 'task' : 'tasks'}
                        </span>
                    </div>
                </div>
                <div className="study-schedule-metric">
                    <div className="study-schedule-metric__label">Exam Countdown</div>
                    <div className="study-schedule-metric__value">
                        <span>{daysToExam != null ? daysToExam : '—'}</span>
                        <span className="study-schedule-metric__unit">
                            {daysToExam != null
                                ? `${daysToExam === 1 ? 'day' : 'days'} left`
                                : formattedExamDate}
                        </span>
                    </div>
                </div>
            </div>

            <div
                className="progress"
                style={{ height: 6, backgroundColor: '#F1F4F9', borderRadius: 999 }}
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Study schedule completion"
            >
                <div
                    className="progress-bar bg-primary"
                    style={{ width: `${progressPercent}%`, borderRadius: 999 }}
                />
            </div>
        </div>
    );
}
