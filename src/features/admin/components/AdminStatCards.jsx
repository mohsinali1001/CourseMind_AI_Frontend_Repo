/**
 * AdminStatCards - Displays aggregate platform metrics for administrators.
 */
export default function AdminStatCards({ stats, isLoading = false }) {
    const {
        total_users = 0,
        total_admins = 0,
        new_users_last_7_days = 0,
        total_courses = 0,
        new_courses_last_7_days = 0,
    } = stats || {};

    const cards = [
        {
            label: 'Total Registered Users',
            value: total_users,
            subtext: `${new_users_last_7_days} joined in last 7 days`,
            badge: `+${new_users_last_7_days} this week`,
            badgeVariant: 'primary',
            icon: 'bi-people',
            iconVariant: 'primary',
        },
        {
            label: 'Total Platform Courses',
            value: total_courses,
            subtext: `${new_courses_last_7_days} created in last 7 days`,
            badge: `+${new_courses_last_7_days} this week`,
            badgeVariant: 'violet',
            icon: 'bi-journal-bookmark',
            iconVariant: 'violet',
        },
        {
            label: 'System Administrators',
            value: total_admins,
            subtext: 'Role-based access administrators',
            badge: 'Admin Access',
            badgeVariant: 'neutral',
            icon: 'bi-shield-check',
            iconVariant: 'blue',
        },
        {
            label: 'Recent Course Growth',
            value: new_courses_last_7_days,
            subtext: 'Courses published in past 7 days',
            badge: 'Last 7 Days',
            badgeVariant: 'pink',
            icon: 'bi-graph-up-arrow',
            iconVariant: 'pink',
        },
    ];

    if (isLoading) {
        return (
            <div className="row g-3 g-md-4 mb-4" aria-busy="true" aria-label="Loading platform statistics">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="col-12 col-sm-6 col-xl-3">
                        <div className="card h-100 border-0 shadow-sm rounded-4 p-4 bg-white placeholder-glow">
                            <span className="placeholder col-6 mb-2 rounded" style={{ height: 16 }} />
                            <span className="placeholder col-4 mb-3 rounded" style={{ height: 32 }} />
                            <span className="placeholder col-8 rounded" style={{ height: 14 }} />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="row g-3 g-md-4 mb-4">
            {cards.map((card, idx) => (
                <div key={idx} className="col-12 col-sm-6 col-xl-3">
                    <div className="card h-100 border-0 shadow-sm rounded-4 p-4 bg-white card-interactive d-flex flex-column justify-content-between">
                        <div>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <span className="label-sm text-muted">{card.label}</span>
                                <div className={`icon-tile icon-tile--${card.iconVariant}`} style={{ width: '2.5rem', height: '2.5rem', fontSize: '1.1rem' }}>
                                    <i className={`bi ${card.icon}`} aria-hidden="true" />
                                </div>
                            </div>

                            <div className="h2 fw-bold text-dark mb-1 tracking-tight">
                                {card.value.toLocaleString()}
                            </div>
                        </div>

                        <div className="pt-2 d-flex align-items-center justify-content-between">
                            <span className="text-secondary text-xs">{card.subtext}</span>
                            <span className={`badge badge-soft-${card.badgeVariant} text-xs px-2 py-0.5 rounded-pill`}>
                                {card.badge}
                            </span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
