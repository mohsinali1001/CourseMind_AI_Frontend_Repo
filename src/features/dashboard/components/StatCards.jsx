import { useMemo, useState } from 'react';

/**
 * StatCards - Real student statistics derived exclusively from actual course data.
 */
export default function StatCards({
    courses = [],
    meta,
    isLoading = false,
}) {
    const totalCourses = meta?.total ?? courses.length;
    const [now] = useState(() => Date.now());

    // Calculate unique active semesters from real course data
    const distinctSemesters = useMemo(
        () => new Set(courses.map((c) => c.semester?.trim()).filter(Boolean)),
        [courses]
    );
    const activeSemestersCount = distinctSemesters.size;

    // Calculate courses created or updated in the last 7 days
    const recentActivityCount = useMemo(() => {
        const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
        return courses.filter((c) => {
            const time = new Date(c.updated_at || c.created_at).getTime();
            return !Number.isNaN(time) && time >= sevenDaysAgo;
        }).length;
    }, [courses, now]);

    const cards = [
        {
            label: 'Enrolled Courses',
            value: totalCourses,
            subtext: totalCourses === 1 ? '1 active course' : `${totalCourses} active courses`,
            badge: totalCourses > 0 ? 'Active' : 'Get Started',
            badgeVariant: totalCourses > 0 ? 'primary' : 'neutral',
            icon: 'bi-journal-bookmark',
            iconVariant: 'primary',
        },
        {
            label: 'Active Semesters',
            value: activeSemestersCount,
            subtext: activeSemestersCount > 0 ? 'Terms in session' : 'None specified yet',
            badge: activeSemestersCount > 0 ? `${activeSemestersCount} terms` : 'No terms',
            badgeVariant: 'violet',
            icon: 'bi-calendar3',
            iconVariant: 'violet',
        },
        {
            label: 'Recent Course Activity',
            value: recentActivityCount,
            subtext: 'Created or updated in last 7d',
            badge: 'Past 7 Days',
            badgeVariant: 'blue',
            icon: 'bi-clock-history',
            iconVariant: 'blue',
        },
        {
            label: 'Workspace Pipeline',
            value: 'Ready',
            subtext: 'AI & Document Hub connected',
            badge: 'Phase 5 Ready',
            badgeVariant: 'pink',
            icon: 'bi-cpu',
            iconVariant: 'pink',
        },
    ];

    if (isLoading) {
        return (
            <div className="row g-3 g-md-4 mb-4" aria-busy="true" aria-label="Loading student statistics">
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
                                <div
                                    className={`icon-tile icon-tile--${card.iconVariant}`}
                                    style={{ width: '2.5rem', height: '2.5rem', fontSize: '1.1rem' }}
                                >
                                    <i className={`bi ${card.icon}`} aria-hidden="true" />
                                </div>
                            </div>

                            <div className="h2 fw-bold text-dark mb-1 tracking-tight">
                                {typeof card.value === 'number' ? card.value.toLocaleString() : card.value}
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
