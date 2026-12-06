/**
 * Course-wide past-paper question statistics cards.
 */
export default function PastPaperStats({ stats = {}, questions = [] }) {
    const total = stats.total ?? 0;
    const pending = stats.pending ?? 0;
    const reviewed = stats.reviewed ?? 0;
    const rejected = stats.rejected ?? 0;

    const difficultyCounts = {
        easy: questions.filter((q) => q.predicted_difficulty === 'easy').length,
        medium: questions.filter((q) => q.predicted_difficulty === 'medium').length,
        hard: questions.filter((q) => q.predicted_difficulty === 'hard').length,
        notPredicted: questions.filter((q) => !q.predicted_difficulty).length,
    };

    const cards = [
        {
            label: 'Total Questions',
            value: total,
            icon: 'bi-question-circle',
            variant: 'primary',
            badge: `${total} Questions`,
        },
        {
            label: 'Pending Review',
            value: pending,
            icon: 'bi-hourglass-split',
            variant: pending > 0 ? 'warning' : 'neutral',
            badge: `${pending} Pending`,
        },
        {
            label: 'Reviewed',
            value: reviewed,
            icon: 'bi-check-circle-fill',
            variant: 'success',
            badge: `${reviewed} Ready`,
        },
        {
            label: 'Rejected',
            value: rejected,
            icon: 'bi-x-circle-fill',
            variant: rejected > 0 ? 'danger' : 'neutral',
            badge: `${rejected} Excluded`,
        },
    ];

    return (
        <div className="d-flex flex-column gap-3">
            <div className="row g-3">
                {cards.map((c) => (
                    <div key={c.label} className="col-6 col-md-3">
                        <div className="pp-card p-3 h-100">
                            <div className="d-flex align-items-center justify-content-between">
                                <div>
                                    <span className="label-sm text-muted d-block">{c.label}</span>
                                    <div className="fw-bold fs-5 text-dark mt-1">{c.value}</div>
                                </div>
                                <div
                                    className={`badge-soft-${c.variant} rounded-3 d-flex align-items-center justify-content-center flex-shrink-0`}
                                    style={{ width: 42, height: 42 }}
                                >
                                    <i
                                        className={`bi ${c.icon} fs-5 text-${c.variant === 'neutral' ? 'secondary' : c.variant}`}
                                        aria-hidden="true"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {questions.length > 0 && (
                <div className="pp-difficulty-bar">
                    <span className="pp-difficulty-bar__title">Predicted difficulty</span>
                    <div className="pp-difficulty-bar__chips ml-tabular">
                        <span className="pp-diff-chip">
                            <span
                                className="pp-diff-dot"
                                style={{ backgroundColor: '#059669' }}
                                aria-hidden="true"
                            />
                            <span>
                                Easy: <strong>{difficultyCounts.easy}</strong>
                            </span>
                        </span>
                        <span className="pp-diff-chip">
                            <span
                                className="pp-diff-dot"
                                style={{ backgroundColor: '#d97706' }}
                                aria-hidden="true"
                            />
                            <span>
                                Medium: <strong>{difficultyCounts.medium}</strong>
                            </span>
                        </span>
                        <span className="pp-diff-chip">
                            <span
                                className="pp-diff-dot"
                                style={{ backgroundColor: '#e11d48' }}
                                aria-hidden="true"
                            />
                            <span>
                                Hard: <strong>{difficultyCounts.hard}</strong>
                            </span>
                        </span>
                        <span className="pp-diff-chip is-muted">
                            <span
                                className="pp-diff-dot"
                                style={{ backgroundColor: '#94a3b8' }}
                                aria-hidden="true"
                            />
                            <span>
                                Not predicted: <strong>{difficultyCounts.notPredicted}</strong>
                            </span>
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
