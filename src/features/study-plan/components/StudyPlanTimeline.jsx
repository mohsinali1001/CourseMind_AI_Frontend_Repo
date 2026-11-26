import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { formatMinutes } from '@/utils/formatMinutes';
import {
    PLAN_ITEM_STATUS,
    PLAN_TASK_TYPE,
    PLAN_TASK_TYPE_META,
} from '../constants';
import PlanItemActions from './PlanItemActions';

/**
 * StudyPlanTimeline - Renders the daily study schedule grouped by planned date.
 */
export default function StudyPlanTimeline({
    courseId,
    items = [],
    topics = [],
    examDate = null,
    onCompleteItem,
    onUpdateItem,
    isCompleting = false,
    isUpdatingItem = false,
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

        // Convert to sorted array chronologically (Undated last)
        return Object.entries(groups)
            .sort(([a], [b]) => {
                if (a === 'Undated') return 1;
                if (b === 'Undated') return -1;
                return a.localeCompare(b);
            })
            .map(([dateStr, dayItems]) => {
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
                {groupedDays.map(({ dateStr, label, isToday, isOverdue, items: dayItems }) => {
                    const completedInDay = dayItems.filter(
                        (item) =>
                            (item.status ||
                                (item.is_done ? PLAN_ITEM_STATUS.DONE : PLAN_ITEM_STATUS.PENDING)) ===
                            PLAN_ITEM_STATUS.DONE
                    ).length;
                    const totalDayMinutes = dayItems.reduce(
                        (sum, item) => sum + (Number(item.estimated_minutes) || 0),
                        0
                    );
                    const totalDayDuration = formatMinutes(totalDayMinutes);

                    return (
                        <div
                            key={dateStr}
                            className={`card study-day-card border p-4 bg-white shadow-2xs transition-all ${
                                isToday
                                    ? 'border-primary border-opacity-40'
                                    : isOverdue
                                    ? 'border-danger border-opacity-30'
                                    : 'border-light-subtle'
                            }`}
                        >
                            {/* Day Header */}
                            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-2.5 border-bottom border-light-subtle">
                                <div className="d-flex align-items-center gap-2 flex-wrap">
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

                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <span className="text-secondary text-2xs fw-medium">
                                        {completedInDay} of {dayItems.length} done
                                    </span>
                                    {totalDayDuration && (
                                        <span className="badge study-duration-pill rounded-pill text-2xs d-inline-flex align-items-center gap-1">
                                            <i className="bi bi-clock" aria-hidden="true" />
                                            <span>{totalDayDuration}</span>
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Topics List for this date */}
                            <div className="d-flex flex-column gap-2.5">
                                {dayItems.map((item) => {
                                    const topicTitle = topicMap.get(item.topic_id) || 'Syllabus Topic';
                                    const utility = Math.round(Number(item.utility_score) || 0);
                                    const status =
                                        item.status ||
                                        (item.is_done ? PLAN_ITEM_STATUS.DONE : PLAN_ITEM_STATUS.PENDING);
                                    const isDone = status === PLAN_ITEM_STATUS.DONE;
                                    const isSkipped = status === PLAN_ITEM_STATUS.SKIPPED;
                                    const isRescheduled = status === PLAN_ITEM_STATUS.RESCHEDULED;
                                    const isMuted = isDone || isSkipped;

                                    const taskMeta =
                                        PLAN_TASK_TYPE_META[item.task_type] ||
                                        PLAN_TASK_TYPE_META[PLAN_TASK_TYPE.REVIEW];
                                    const durationText = formatMinutes(item.estimated_minutes);

                                    return (
                                        <div
                                            key={item.id}
                                            className={`study-plan-item p-3 px-3.5 rounded-3 border transition-all d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 ${
                                                isMuted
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
                                                        checked={isDone}
                                                        onChange={() => {
                                                            if (isDone) {
                                                                if (!isUpdatingItem) {
                                                                    onUpdateItem?.(item.id, {
                                                                        status: PLAN_ITEM_STATUS.PENDING,
                                                                    });
                                                                }
                                                            } else if (!isUpdatingItem && !isCompleting) {
                                                                if (onUpdateItem) {
                                                                    onUpdateItem(item.id, {
                                                                        status: PLAN_ITEM_STATUS.DONE,
                                                                    });
                                                                } else {
                                                                    onCompleteItem?.(item.id);
                                                                }
                                                            }
                                                        }}
                                                        disabled={isCompleting || isUpdatingItem}
                                                        aria-label={
                                                            isDone
                                                                ? `Restore ${topicTitle} to pending`
                                                                : `Mark ${topicTitle} done`
                                                        }
                                                        style={{ width: 22, height: 22 }}
                                                    />
                                                </div>

                                                {/* Topic Info */}
                                                <div className="min-w-0">
                                                    <div className="d-flex align-items-center gap-1.5 flex-wrap mb-1">
                                                        {/* Task Type Badge */}
                                                        <span
                                                            className={`badge rounded-pill text-2xs fw-semibold px-2 py-0.5 d-inline-flex align-items-center gap-1.5 ${taskMeta.badgeClass}`}
                                                        >
                                                            <i className={`bi ${taskMeta.icon}`} aria-hidden="true" />
                                                            <span>{taskMeta.label}</span>
                                                        </span>

                                                        {/* Estimated Duration Pill */}
                                                        {durationText && (
                                                            <span className="badge study-duration-pill rounded-pill text-2xs px-2 py-0.5 d-inline-flex align-items-center gap-1">
                                                                <i className="bi bi-clock" aria-hidden="true" />
                                                                <span>{durationText}</span>
                                                            </span>
                                                        )}

                                                        {/* Status Pill */}
                                                        {isDone && (
                                                            <span className="badge badge-soft-success rounded-pill text-2xs fw-bold px-2 py-0.5 d-inline-flex align-items-center gap-1">
                                                                <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                                                <span>Done</span>
                                                            </span>
                                                        )}
                                                        {isSkipped && (
                                                            <span className="badge badge-soft-neutral rounded-pill text-2xs fw-semibold px-2 py-0.5 d-inline-flex align-items-center gap-1">
                                                                <i className="bi bi-skip-forward-fill" aria-hidden="true" />
                                                                <span>Skipped</span>
                                                            </span>
                                                        )}
                                                        {isRescheduled && (
                                                            <span className="badge badge-soft-primary rounded-pill text-2xs fw-semibold px-2 py-0.5 d-inline-flex align-items-center gap-1">
                                                                <i className="bi bi-calendar-check" aria-hidden="true" />
                                                                <span>Rescheduled</span>
                                                            </span>
                                                        )}
                                                        {!isDone && !isSkipped && !isRescheduled && (
                                                            <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5">
                                                                Utility {utility}%
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="mb-0.5">
                                                        <span
                                                            className={`fw-bold text-sm ${
                                                                isMuted
                                                                    ? 'text-decoration-line-through text-secondary'
                                                                    : 'text-dark'
                                                            }`}
                                                        >
                                                            {topicTitle}
                                                        </span>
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
                                            <div className="d-flex align-items-center gap-2 flex-wrap flex-shrink-0 ms-auto ms-lg-0">
                                                {onUpdateItem && (
                                                    <PlanItemActions
                                                        item={item}
                                                        topicTitle={topicTitle}
                                                        examDate={examDate}
                                                        isPending={isUpdatingItem}
                                                        onUpdateItem={onUpdateItem}
                                                    />
                                                )}
                                                <Link
                                                    to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${item.topic_id}`}
                                                    className="btn btn-sm btn-white border border-light-subtle text-primary text-2xs px-2.5 py-1.5 shadow-2xs d-inline-flex align-items-center gap-1.5 hover-border-primary study-item-action-btn"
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
                    );
                })}
            </div>
        </div>
    );
}
