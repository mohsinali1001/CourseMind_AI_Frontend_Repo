/**
 * SyllabusStats — three harmonized KPI cards: Total Topics, Reviewed, Pending Review.
 */
export default function SyllabusStats({ topics = [] }) {
    const total = topics.length;
    const reviewed = topics.filter((t) => t.reviewed).length;
    const pending = total - reviewed;
    const pct = total > 0 ? Math.round((reviewed / total) * 100) : 0;

    const cards = [
        {
            label: 'Total Topics',
            value: total,
            helper: 'In curriculum tree',
            icon: 'bi-diagram-3',
            tileClass: 'is-primary',
        },
        {
            label: 'Reviewed',
            value: reviewed,
            helper: total > 0 ? `${pct}% verified` : 'No topics yet',
            icon: 'bi-check-circle',
            tileClass: 'is-success',
        },
        {
            label: 'Pending Review',
            value: pending,
            helper: pending > 0 ? 'Awaiting confirmation' : 'All topics verified',
            icon: 'bi-hourglass-split',
            tileClass: pending > 0 ? 'is-warning' : 'is-neutral',
        },
    ];

    return (
        <section className="syllabus-kpi-grid" aria-label="Syllabus topic summary">
            {cards.map(({ label, value, helper, icon, tileClass }) => (
                <div key={label} className="syllabus-kpi-card">
                    <div className="min-w-0">
                        <div className="syllabus-kpi-card__label">{label}</div>
                        <div className="syllabus-kpi-card__value">{value}</div>
                        <div className="syllabus-kpi-card__helper text-truncate">{helper}</div>
                    </div>
                    <div className={`syllabus-kpi-card__icon ${tileClass}`} aria-hidden="true">
                        <i className={`bi ${icon}`} />
                    </div>
                </div>
            ))}
        </section>
    );
}
