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
            subtext: 'Joined in last 7 days',
            badge: `+${new_users_last_7_days} this week`,
            badgeVariant: 'primary',
            icon: 'bi-people',
            iconVariant: 'primary',
        },
        {
            label: 'Total Platform Courses',
            value: total_courses,
            subtext: 'Created in last 7 days',
            badge: `+${new_courses_last_7_days} this week`,
            badgeVariant: 'violet',
            icon: 'bi-journal-bookmark',
            iconVariant: 'violet',
        },
        {
            label: 'System Administrators',
            value: total_admins,
            subtext: 'Admin access accounts',
            badge: 'Admin Access',
            badgeVariant: 'neutral',
            icon: 'bi-shield-check',
            iconVariant: 'blue',
        },
        {
            label: 'Recent Course Growth',
            value: new_courses_last_7_days,
            subtext: 'Published in last 7 days',
            badge: 'Last 7 Days',
            badgeVariant: 'pink',
            icon: 'bi-graph-up-arrow',
            iconVariant: 'pink',
        },
    ];

    if (isLoading) {
        return (
            <div className="admin-stats-grid" aria-busy="true" aria-label="Loading platform statistics">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="admin-stat-card placeholder-glow">
                        <span className="placeholder col-6 mb-2 rounded" style={{ height: 14 }} />
                        <span className="placeholder col-4 mb-3 rounded" style={{ height: 30 }} />
                        <span className="placeholder col-8 rounded" style={{ height: 14 }} />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="admin-stats-grid">
            {cards.map((card, idx) => (
                <div key={idx} className="admin-stat-card">
                    <div>
                        <div className="d-flex align-items-center justify-content-between gap-2">
                            <span className="admin-stat-card__eyebrow">{card.label}</span>
                            <div className={`icon-tile icon-tile--${card.iconVariant} admin-stat-card__icon`}>
                                <i className={`bi ${card.icon}`} aria-hidden="true" />
                            </div>
                        </div>

                        <div className="admin-stat-card__value">
                            {card.value.toLocaleString()}
                        </div>
                    </div>

                    <div className="admin-stat-card__footer">
                        <span className="admin-stat-card__helper text-truncate">{card.subtext}</span>
                        <span className={`badge badge-soft-${card.badgeVariant} admin-stat-card__pill`}>
                            {card.badge}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}
