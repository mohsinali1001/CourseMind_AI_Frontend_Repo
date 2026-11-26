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
            <div className="study-schedule-summary-card mb-4">
                <div className="study-schedule-metrics-grid mb-3">
                    <div className="study-schedule-metric">
                        <div className="study-schedule-metric__label">Tasks Completed</div>
                        <div className="study-schedule-metric__value">
                            <span>{doneCount} / {totalCount}</span>
                            <span className="study-schedule-metric__unit">topics</span>
                        </div>
                    </div>

                    <div className="study-schedule-metric">
                        <div className="study-schedule-metric__label">Overall Readiness</div>
                        <div className="study-schedule-metric__value">
                            <span className="text-primary">{progressPercent}%</span>
                            <span className="study-schedule-metric__unit">progress</span>
                        </div>
                    </div>

                    {daysToExam != null && (
                        <div className="study-schedule-metric">
                            <div className="study-schedule-metric__label">Time to Exam</div>
                            <div className="study-schedule-metric__value">
                                <span>{daysToExam}</span>
                                <span className="study-schedule-metric__unit">
                                    {daysToExam === 1 ? 'day' : 'days'} left
                                </span>
                            </div>
                        </div>
                    )}

                    <div className="study-schedule-metric">
                        <div className="study-schedule-metric__label">Schedule Status</div>
                        <div>
                            <span
                                className={`study-header-pill ${
                                    allCompleted
                                        ? 'study-header-pill--success'
                                        : 'study-header-pill--primary'
                                }`}
                            >
                                <i
                                    className={`bi ${allCompleted ? 'bi-trophy-fill' : 'bi-clock-history'}`}
                                    aria-hidden="true"
                                />
                                <span>{allCompleted ? 'All Topics Mastered!' : 'Plan In Progress'}</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div
                    className="progress"
                    style={{ height: 6, backgroundColor: '#F1F4F9', borderRadius: 999 }}
                    role="progressbar"
                    aria-valuenow={progressPercent}
                    aria-valuemin="0"
                    aria-valuemax="100"
                >
                    <div
                        className="progress-bar bg-primary transition-all"
                        style={{ width: `${progressPercent}%`, borderRadius: 999 }}
                    />
                </div>
            </div>

            {/* Daily Groups */}
            <div className="d-flex flex-column">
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
                            className={`study-day-card ${
                                isToday
                                    ? 'is-today'
                                    : isOverdue
                                    ? 'is-overdue'
                                    : ''
                            }`}
                        >
                            {/* Day Header */}
                            <div className="study-day-card__header">
                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <span
                                        className={`study-day-card__icon ${
                                            isToday ? 'is-today' : isOverdue ? 'is-overdue' : ''
                                        }`}
                                        aria-hidden="true"
                                    >
                                        <i
                                            className={`bi ${
                                                isToday ? 'bi-calendar-check-fill' : isOverdue ? 'bi-calendar-x-fill' : 'bi-calendar-day'
                                            }`}
                                        />
                                    </span>
                                    <h3 className="h6 fw-bold text-dark mb-0">{label}</h3>
                                    {isToday && (
                                        <span className="study-day-pill is-today">
                                            Today
                                        </span>
                                    )}
                                    {isOverdue && (
                                        <span className="study-day-pill is-overdue">
                                            Overdue
                                        </span>
                                    )}
                                </div>

                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <span className="text-secondary text-2xs fw-medium">
                                        {completedInDay} of {dayItems.length} done
                                    </span>
                                    {totalDayDuration && (
                                        <span className="study-duration-pill">
                                            <i className="bi bi-clock" aria-hidden="true" />
                                            <span>{totalDayDuration}</span>
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Topics List for this date */}
                            <div className="d-flex flex-column">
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
                                            className={`study-plan-item ${isMuted ? 'is-muted' : ''}`}
                                        >
                                            <div className="study-plan-item__left">
                                                {/* Completion Checkbox */}
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input study-plan-item__checkbox"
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
                                                />

                                                {/* Topic Info */}
                                                <div className="min-w-0 flex-grow-1">
                                                    <div className="study-plan-item__pills">
                                                        {/* Task Type Badge */}
                                                        <span className={`study-task-badge ${taskMeta.badgeClass}`}>
                                                            <i className={`bi ${taskMeta.icon}`} aria-hidden="true" />
                                                            <span>{taskMeta.label}</span>
                                                        </span>

                                                        {/* Estimated Duration Pill */}
                                                        {durationText && (
                                                            <span className="study-duration-pill">
                                                                <i className="bi bi-clock" aria-hidden="true" />
                                                                <span>{durationText}</span>
                                                            </span>
                                                        )}

                                                        {/* Status Pill */}
                                                        {isDone && (
                                                            <span className="study-status-badge is-done">
                                                                <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                                                <span>Done</span>
                                                            </span>
                                                        )}
                                                        {isSkipped && (
                                                            <span className="study-status-badge is-skipped">
                                                                <i className="bi bi-skip-forward-fill" aria-hidden="true" />
                                                                <span>Skipped</span>
                                                            </span>
                                                        )}
                                                        {isRescheduled && (
                                                            <span className="study-status-badge is-rescheduled">
                                                                <i className="bi bi-calendar-check" aria-hidden="true" />
                                                                <span>Rescheduled</span>
                                                            </span>
                                                        )}
                                                        {!isDone && !isSkipped && !isRescheduled && (
                                                            <span className="study-utility-pill">
                                                                Utility {utility}%
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div
                                                        className={`study-plan-item__title ${
                                                            isMuted ? 'is-muted' : ''
                                                        }`}
                                                    >
                                                        {topicTitle}
                                                    </div>

                                                    {item.reason && (
                                                        <div className="study-plan-item__reason">
                                                            <i className="bi bi-lightbulb-fill text-warning flex-shrink-0" aria-hidden="true" />
                                                            <span className="text-break">{item.reason}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="study-plan-item__actions study-item-actions">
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
                                                    className="study-item-action-btn study-practise-btn"
                                                >
                                                    <i className="bi bi-lightning-charge" aria-hidden="true" />
                                                    <span>Practise</span>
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
