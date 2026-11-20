/**
 * Course-wide past-paper question statistics cards.
 */
export default function PastPaperStats({ stats = {} }) {
    const total = stats.total ?? 0;
    const pending = stats.pending ?? 0;
    const reviewed = stats.reviewed ?? 0;
    const rejected = stats.rejected ?? 0;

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
        <div className="row g-3 mb-4">
            {cards.map((c) => (
                <div key={c.label} className="col-6 col-md-3">
                    <div className="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white">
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
    );
}
