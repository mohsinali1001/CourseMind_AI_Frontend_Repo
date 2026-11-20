import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';

/**
 * StudyPlanTimeline - Renders the daily study schedule grouped by planned date.
 */
export default function StudyPlanTimeline({
    courseId,
    items = [],
    topics = [],
    onCompleteItem,
    isCompleting = false,
    daysToExam = null,
}) {
    // Map topic IDs to title
    const topicMap = useMemo(() => {
        const map = new Map();
        topics.forEach((t) => {
            map.set(t.topic_id || t.id, t.title);
        });
        return map;
    }, [topics]);

    // Group items by planned_date (e.g. "2026-11-25")
    const groupedDays = useMemo(() => {
        const groups = {};
        const todayStr = new Date().toISOString().slice(0, 10);

        items.forEach((item) => {
            const dateKey = item.planned_date ? item.planned_date.slice(0, 10) : 'Undated';
            if (!groups[dateKey]) {
                groups[dateKey] = [];
            }
            groups[dateKey].push(item);
        });

        // Convert to sorted array
        return Object.entries(groups).map(([dateStr, dayItems]) => {
            let label = dateStr;
            let isOverdue = false;
            let isToday = false;

            if (dateStr !== 'Undated') {
                try {
                    const parsedDate = new Date(`${dateStr}T00:00:00`);
                    label = parsedDate.toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                    });

                    if (dateStr < todayStr) {
                        isOverdue = dayItems.some((i) => !i.is_done);
                    } else if (dateStr === todayStr) {
                        isToday = true;
                    }
                } catch {
                    label = dateStr;
                }
            }

            return {
                dateStr,
                label,
                isToday,
                isOverdue,
                items: dayItems,
            };
        });
    }, [items]);

    const totalCount = items.length;
    const doneCount = items.filter((i) => i.is_done).length;
    const progressPercent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
    const allCompleted = totalCount > 0 && doneCount === totalCount;

    return (
        <div className="study-plan-timeline">
            {/* KPI Progress Card */}
            <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs mb-4">
                <div className="row g-3 align-items-center mb-3">
                    <div className="col-12 col-sm-6 col-md-3">
                        <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                            Tasks Completed
                        </span>
                        <div className="d-flex align-items-baseline gap-1.5">
                            <span className="fs-3 fw-bold text-dark font-monospace">{doneCount}</span>
                            <span className="text-secondary text-xs">/ {totalCount} topics</span>
                        </div>
                    </div>

                    <div className="col-12 col-sm-6 col-md-3">
                        <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                            Overall Readiness
                        </span>
                        <div className="d-flex align-items-baseline gap-1.5">
                            <span className="fs-3 fw-bold text-primary font-monospace">{progressPercent}%</span>
                            <span className="text-secondary text-2xs">progress</span>
                        </div>
                    </div>

                    {daysToExam != null && (
                        <div className="col-12 col-sm-6 col-md-3">
                            <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                Time to Exam
                            </span>
                            <div className="d-flex align-items-baseline gap-1.5">
                                <span className="fs-3 fw-bold text-dark font-monospace">{daysToExam}</span>
                                <span className="text-secondary text-xs">days left</span>
                            </div>
                        </div>
                    )}

                    <div className="col-12 col-sm-6 col-md-3">
                        <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                            Schedule Status
                        </span>
                        <span
                            className={`badge rounded-pill text-xs fw-semibold px-2.5 py-1.5 ${
                                allCompleted
                                    ? 'badge-soft-success'
                                    : 'badge-soft-primary'
                            }`}
                        >
                            <i
                                className={`bi ${allCompleted ? 'bi-trophy-fill' : 'bi-clock-history'} me-1`}
                                aria-hidden="true"
                            />
                            {allCompleted ? 'All Topics Mastered!' : 'Plan In Progress'}
                        </span>
                    </div>
                </div>

                {/* Progress Bar */}
                <div
                    className="progress rounded-pill bg-light border border-light-subtle"
                    style={{ height: 8 }}
                    role="progressbar"
                    aria-valuenow={progressPercent}
                    aria-valuemin="0"
                    aria-valuemax="100"
                >
                    <div
                        className="progress-bar rounded-pill transition-all"
                        style={{
                            width: `${progressPercent}%`,
                            background: 'var(--cm-gradient, linear-gradient(135deg, #6366f1 0%, #a855f7 100%))',
                        }}
                    />
                </div>
            </div>

            {/* Daily Groups */}
            <div className="d-flex flex-column gap-3.5">
                {groupedDays.map(({ dateStr, label, isToday, isOverdue, items: dayItems }) => (
                    <div
                        key={dateStr}
                        className={`card border rounded-4 p-4 bg-white shadow-2xs transition-all ${
                            isToday
                                ? 'border-primary border-opacity-40'
                                : isOverdue
                                ? 'border-danger border-opacity-30'
                                : 'border-light-subtle'
                        }`}
                    >
                        {/* Day Header */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-2.5 border-bottom border-light-subtle">
                            <div className="d-flex align-items-center gap-2">
                                <span
                                    className={`badge rounded-circle p-1.5 ${
                                        isToday ? 'badge-soft-primary' : isOverdue ? 'badge-soft-danger' : 'badge-soft-neutral'
                                    }`}
                                >
                                    <i
                                        className={`bi ${
                                            isToday ? 'bi-calendar-check-fill' : isOverdue ? 'bi-calendar-x-fill' : 'bi-calendar-day'
                                        } text-primary`}
                                        aria-hidden="true"
                                    />
                                </span>
                                <h3 className="h6 fw-bold text-dark mb-0">{label}</h3>
                                {isToday && (
                                    <span className="badge badge-soft-primary rounded-pill text-2xs fw-bold px-2 py-0.5">
                                        Today
                                    </span>
                                )}
                                {isOverdue && (
                                    <span className="badge badge-soft-danger rounded-pill text-2xs fw-bold px-2 py-0.5">
                                        Overdue
                                    </span>
                                )}
                            </div>

                            <span className="text-secondary text-2xs">
                                {dayItems.length} {dayItems.length === 1 ? 'topic' : 'topics'} scheduled
                            </span>
                        </div>

                        {/* Topics List for this date */}
                        <div className="d-flex flex-column gap-2.5">
                            {dayItems.map((item) => {
                                const topicTitle = topicMap.get(item.topic_id) || 'Syllabus Topic';
                                const utility = Math.round(Number(item.utility_score) || 0);

                                return (
                                    <div
                                        key={item.id}
                                        className={`p-3 px-3.5 rounded-3 border transition-all d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 ${
                                            item.is_done
                                                ? 'bg-light border-light-subtle text-muted opacity-80'
                                                : 'bg-white border-light-subtle hover-border-primary hover-shadow-2xs'
                                        }`}
                                    >
                                        <div className="d-flex align-items-start gap-3 min-w-0">
                                            {/* Completion Checkbox */}
                                            <div className="pt-0.5 flex-shrink-0">
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input cursor-pointer"
                                                    checked={item.is_done}
                                                    onChange={() => {
                                                        if (!item.is_done && !isCompleting) {
                                                            onCompleteItem?.(item.id);
                                                        }
                                                    }}
                                                    disabled={item.is_done || isCompleting}
                                                    aria-label={`Mark ${topicTitle} complete`}
                                                    style={{ width: 22, height: 22 }}
                                                />
                                            </div>

                                            {/* Topic Info */}
                                            <div className="min-w-0">
                                                <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                                                    <span className={`fw-bold text-sm ${item.is_done ? 'text-decoration-line-through text-secondary' : 'text-dark'}`}>
                                                        {topicTitle}
                                                    </span>
                                                    {item.is_done ? (
                                                        <span className="badge badge-soft-success rounded-pill text-2xs fw-bold px-2 py-0.5 d-inline-flex align-items-center gap-1">
                                                            <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                                            <span>Completed</span>
                                                        </span>
                                                    ) : (
                                                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5">
                                                            Utility {utility}%
                                                        </span>
                                                    )}
                                                </div>

                                                {item.reason && (
                                                    <div className="d-flex align-items-center gap-1.5 text-secondary text-2xs mt-1">
                                                        <i className="bi bi-lightbulb-fill text-warning flex-shrink-0" aria-hidden="true" />
                                                        <span className="text-break">{item.reason}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="d-flex align-items-center gap-2 flex-shrink-0 ms-auto ms-md-0">
                                            <Link
                                                to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${item.topic_id}`}
                                                className="btn btn-sm btn-white border border-light-subtle text-primary text-2xs px-3 py-1.5 shadow-2xs d-inline-flex align-items-center gap-1.5 hover-border-primary"
                                            >
                                                <i className="bi bi-lightning-charge" aria-hidden="true" />
                                                <span>Practise Now</span>
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
