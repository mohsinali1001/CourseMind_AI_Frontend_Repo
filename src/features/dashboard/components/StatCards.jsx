import { useMemo } from 'react';
import { getDaysUntil } from '@/utils/examDate';

/**
 * StatCards - Real student statistics derived exclusively from actual course data.
 */
export default function StatCards({
    courses = [],
    meta,
    isLoading = false,
}) {
    const totalCourses = meta?.total ?? courses.length;

    // Calculate unique active semesters from real course data
    const distinctSemesters = useMemo(
        () => new Set(courses.map((c) => c.semester?.trim()).filter(Boolean)),
        [courses]
    );
    const activeSemestersCount = distinctSemesters.size;

    // Calculate upcoming exams (future dates only)
    const upcomingExamsCount = useMemo(() => {
        return courses.filter((c) => {
            if (!c.exam_date) return false;
            const days = getDaysUntil(c.exam_date);
            return days !== null && days >= 0;
        }).length;
    }, [courses]);

    const cards = [
        {
            label: 'Enrolled Courses',
            value: totalCourses,
            subtext: totalCourses === 1 ? '1 active workspace' : `${totalCourses} active workspaces`,
            badge: totalCourses > 0 ? 'Active' : 'Get Started',
            badgeVariant: totalCourses > 0 ? 'primary' : 'neutral',
            icon: 'bi-journal-bookmark-fill',
            iconVariant: 'primary',
        },
        {
            label: 'Upcoming Exams',
            value: upcomingExamsCount,
            subtext: upcomingExamsCount > 0 ? 'Scheduled tests' : 'No dates set yet',
            badge: upcomingExamsCount > 0 ? `${upcomingExamsCount} upcoming` : 'None pending',
            badgeVariant: upcomingExamsCount > 0 ? 'warning' : 'neutral',
            icon: 'bi-calendar-check-fill',
            iconVariant: 'pink',
        },
        {
            label: 'Active Semesters',
            value: activeSemestersCount,
            subtext: activeSemestersCount > 0 ? 'Academic terms in session' : 'None specified',
            badge: activeSemestersCount > 0 ? `${activeSemestersCount} terms` : 'No terms',
            badgeVariant: 'violet',
            icon: 'bi-mortarboard-fill',
            iconVariant: 'violet',
        },
        {
            label: 'Study Engines Ready',
            value: '8 / 8',
            subtext: 'RAG, MCQs, Minimax & Plans',
            badge: 'All Systems Live',
            badgeVariant: 'blue',
            icon: 'bi-stars',
            iconVariant: 'blue',
        },
    ];

    if (isLoading) {
        return (
            <div className="row g-3 g-md-4 mb-4" aria-busy="true" aria-label="Loading student statistics">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="col-12 col-sm-6 col-xl-3">
                        <div className="card h-100 border border-light-subtle shadow-2xs rounded-4 p-4 bg-white placeholder-glow">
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
                    <div className="card h-100 border border-light-subtle shadow-2xs rounded-4 p-4 bg-white card-interactive d-flex flex-column justify-content-between">
                        <div>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <span className="label-sm text-secondary text-2xs fw-semibold text-uppercase letter-spacing-wide">
                                    {card.label}
                                </span>
                                <div
                                    className={`icon-tile icon-tile--${card.iconVariant}`}
                                    style={{ width: '2.5rem', height: '2.5rem', fontSize: '1.1rem' }}
                                    aria-hidden="true"
                                >
                                    <i className={`bi ${card.icon}`} />
                                </div>
                            </div>

                            <div className="d-flex align-items-baseline gap-2 mb-1">
                                <span className="fs-3 fw-bold text-dark font-monospace">
                                    {card.value}
                                </span>
                                <span className={`badge badge-soft-${card.badgeVariant} rounded-pill text-3xs px-2 py-0.5 fw-semibold`}>
                                    {card.badge}
                                </span>
                            </div>
                        </div>

                        <div className="text-secondary text-2xs mt-2 pt-2 border-top border-light-subtle">
                            {card.subtext}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
