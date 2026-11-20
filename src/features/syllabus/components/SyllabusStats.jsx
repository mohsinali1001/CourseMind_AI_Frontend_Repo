/**
 * SyllabusStats — three summary cards: Total, Reviewed, Pending.
 */
export default function SyllabusStats({ topics = [] }) {
    const total = topics.length;
    const reviewed = topics.filter((t) => t.reviewed).length;
    const pending = total - reviewed;
    const pct = total > 0 ? Math.round((reviewed / total) * 100) : 0;

    return (
        <div className="row g-3 mb-4">
            {[
                {
                    label: 'Total Topics',
                    value: total,
                    icon: 'bi-diagram-3',
                    variant: 'primary',
                },
                {
                    label: 'Reviewed',
                    value: reviewed,
                    sub: total > 0 ? `${pct}%` : null,
                    icon: 'bi-check-circle',
                    variant: 'success',
                },
                {
                    label: 'Pending Review',
                    value: pending,
                    icon: 'bi-hourglass-split',
                    variant: pending > 0 ? 'warning' : 'neutral',
                },
            ].map(({ label, value, sub, icon, variant }) => (
                <div key={label} className="col-6 col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className={`badge-soft-${variant} rounded-3 d-flex align-items-center justify-content-center flex-shrink-0`}
                                style={{ width: 44, height: 44 }}
                            >
                                <i className={`bi ${icon} fs-5 text-${variant === 'neutral' ? 'secondary' : variant}`} aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <div className="text-muted label-sm">{label}</div>
                                <div className="fw-bold fs-5 text-dark lh-1 mt-1">
                                    {value}
                                    {sub && (
                                        <span className="fs-6 fw-normal text-secondary ms-1">
                                            ({sub})
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
