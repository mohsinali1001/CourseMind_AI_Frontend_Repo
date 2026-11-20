import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getDaysUntil, formatExamDate } from '@/utils/examDate';
import { COURSE_TAB, coursePath } from '@/constants/routes';

/**
 * UpcomingExamsList - Real chronological schedule of upcoming course exams.
 * Computes days remaining and urgency styling from course.exam_date.
 */
export default function UpcomingExamsList({
    courses = [],
    isLoading = false,
    onSetExamDate,
}) {
    // Filter and sort exams chronologically (soonest first)
    const upcomingExams = useMemo(() => {
        return courses
            .filter((c) => Boolean(c.exam_date))
            .map((c) => {
                const daysRemaining = getDaysUntil(c.exam_date);
                return {
                    ...c,
                    daysRemaining,
                    formattedExamDate: formatExamDate(c.exam_date),
                };
            })
            .filter((c) => c.daysRemaining !== null && c.daysRemaining >= 0)
            .sort((a, b) => a.daysRemaining - b.daysRemaining);
    }, [courses]);

    if (isLoading) {
        return (
            <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs mb-4">
                <div className="d-flex align-items-center justify-content-between mb-3 placeholder-glow">
                    <span className="placeholder rounded col-4" style={{ height: 20 }} />
                    <span className="placeholder rounded-pill col-2" style={{ height: 22 }} />
                </div>
                <div className="d-flex flex-column gap-3 placeholder-glow">
                    {[1, 2].map((i) => (
                        <div key={i} className="p-3 rounded-3 border bg-light d-flex align-items-center justify-content-between">
                            <div className="d-flex align-items-center gap-3 w-75">
                                <span className="placeholder rounded-3" style={{ width: 44, height: 44 }} />
                                <div className="w-100">
                                    <span className="placeholder rounded col-6 d-block mb-1" style={{ height: 16 }} />
                                    <span className="placeholder rounded col-4 d-block" style={{ height: 12 }} />
                                </div>
                            </div>
                            <span className="placeholder rounded-pill" style={{ width: 80, height: 28 }} />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="card border border-light-subtle rounded-4 p-4 p-md-4.5 bg-white shadow-2xs mb-4 upcoming-exams-card">
            {/* Header */}
            <div className="d-flex align-items-center justify-content-between mb-3.5 pb-2 border-bottom border-light-subtle flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                    <div
                        className="rounded-3 d-flex align-items-center justify-content-center text-primary flex-shrink-0"
                        style={{ width: 36, height: 36, background: 'rgba(99, 102, 241, 0.1)' }}
                        aria-hidden="true"
                    >
                        <i className="bi bi-calendar-check fs-5" />
                    </div>
                    <div>
                        <h2 className="h6 fw-bold text-dark mb-0">Upcoming Exams</h2>
                        <span className="text-secondary text-2xs">Chronological test countdowns</span>
                    </div>
                </div>

                <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1 font-monospace">
                    {upcomingExams.length} {upcomingExams.length === 1 ? 'exam scheduled' : 'exams scheduled'}
                </span>
            </div>

            {/* Content List or Empty State */}
            {upcomingExams.length === 0 ? (
                <div className="text-center py-4 px-2">
                    <div
                        className="d-inline-flex align-items-center justify-content-center rounded-circle bg-light text-secondary mb-2"
                        style={{ width: 48, height: 48 }}
                        aria-hidden="true"
                    >
                        <i className="bi bi-calendar-x fs-5" />
                    </div>
                    <div className="fw-semibold text-xs text-dark mb-1">
                        No upcoming exams scheduled
                    </div>
                    <p className="text-secondary text-2xs mx-auto mb-3" style={{ maxWidth: '28rem', lineHeight: 1.5 }}>
                        Add target exam dates to your courses to activate countdown badges and unlock prioritized AI study plans before test day.
                    </p>
                    {courses.length > 0 && onSetExamDate && (
                        <button
                            type="button"
                            className="btn btn-sm btn-white text-xs border border-light-subtle shadow-2xs text-secondary hover-text-primary d-inline-flex align-items-center gap-1.5"
                            onClick={() => onSetExamDate(courses[0])}
                        >
                            <i className="bi bi-calendar-plus" aria-hidden="true" />
                            <span>Set Exam Date on {courses[0].course_code || courses[0].title}</span>
                        </button>
                    )}
                </div>
            ) : (
                <div className="d-flex flex-column gap-2.5">
                    {upcomingExams.map((course) => {
                        const isCritical = course.daysRemaining <= 7;
                        const isApproaching = course.daysRemaining > 7 && course.daysRemaining <= 14;

                        return (
                            <div
                                key={course.id}
                                className="p-3 rounded-3 border border-light-subtle bg-white hover-border-primary transition-all d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 shadow-2xs"
                            >
                                <div className="d-flex align-items-center gap-3 min-w-0">
                                    {/* Days countdown badge tile */}
                                    <div
                                        className={`rounded-3 d-flex flex-column align-items-center justify-content-center text-center p-2 flex-shrink-0 ${
                                            isCritical
                                                ? 'bg-danger-subtle text-danger border border-danger-subtle'
                                                : isApproaching
                                                ? 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
                                                : 'bg-primary-subtle text-primary border border-primary-subtle'
                                        }`}
                                        style={{ width: 56, minHeight: 52 }}
                                    >
                                        <span className="fw-black fs-5 lh-1">
                                            {course.daysRemaining}
                                        </span>
                                        <span className="text-3xs fw-bold text-uppercase letter-spacing-wider mt-0.5">
                                            {course.daysRemaining === 1 ? 'day' : 'days'}
                                        </span>
                                    </div>

                                    {/* Course & Date Info */}
                                    <div className="min-w-0">
                                        <div className="d-flex align-items-center gap-2 flex-wrap mb-0.5">
                                            {course.course_code && (
                                                <span className="badge badge-soft-primary rounded-pill text-2xs fw-bold px-2 py-0.5">
                                                    {course.course_code}
                                                </span>
                                            )}
                                            <span className="fw-bold text-dark text-xs text-truncate" style={{ maxWidth: 260 }}>
                                                {course.title}
                                            </span>
                                        </div>

                                        <div className="text-secondary text-2xs d-flex align-items-center gap-2 flex-wrap">
                                            <span>
                                                <i className="bi bi-calendar3 me-1 text-muted" aria-hidden="true" />
                                                {course.formattedExamDate}
                                            </span>
                                            {course.semester && (
                                                <span>• {course.semester}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Status Pill & Action Link */}
                                <div className="d-flex align-items-center justify-content-between justify-content-sm-end gap-2 flex-shrink-0">
                                    {isCritical ? (
                                        <span className="badge bg-danger-subtle text-danger rounded-pill text-2xs px-2.5 py-1 fw-bold animate-pulse">
                                            <i className="bi bi-alarm me-1" aria-hidden="true" />
                                            Exam Week
                                        </span>
                                    ) : isApproaching ? (
                                        <span className="badge bg-warning-subtle text-warning-emphasis rounded-pill text-2xs px-2.5 py-1 fw-semibold">
                                            Upcoming
                                        </span>
                                    ) : null}

                                    <Link
                                        to={coursePath(course.id, COURSE_TAB.OVERVIEW)}
                                        className="btn btn-sm btn-white border border-light-subtle shadow-2xs text-secondary hover-text-primary px-3 py-1.5 text-xs fw-semibold d-inline-flex align-items-center gap-1 text-decoration-none"
                                        title={`Open workspace for ${course.title}`}
                                    >
                                        <span>Open</span>
                                        <i className="bi bi-arrow-right text-muted" aria-hidden="true" />
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
