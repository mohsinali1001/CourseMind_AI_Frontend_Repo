import { useMemo, useState } from 'react';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { formatMinutes } from '@/utils/formatMinutes';
import { formatPercent } from '@/utils/formatPercent';
import {
    ACTIVITY_TYPE,
    PLAN_TASK_TYPE,
    PLAN_TASK_TYPE_META,
} from '../constants';

const FILTER_OPTIONS = [
    { key: 'all', label: 'All Activity', icon: 'bi-layers' },
    { key: ACTIVITY_TYPE.PRACTICE_SESSION, label: 'Practice Sessions', icon: 'bi-lightning-charge' },
    { key: ACTIVITY_TYPE.REVISION_TASK, label: 'Completed Tasks', icon: 'bi-check2-circle' },
];

function formatActivityTimestamp(rawDate) {
    if (!rawDate) return '';
    const date = new Date(rawDate);
    if (Number.isNaN(date.getTime())) return '';

    const now = new Date();
    const todayStr = now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    const timePart = date.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
    });

    if (date.toDateString() === todayStr) {
        return `Today, ${timePart}`;
    }
    if (date.toDateString() === yesterday.toDateString()) {
        return `Yesterday, ${timePart}`;
    }
    const datePart = date.toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
    return `${datePart}, ${timePart}`;
}

function ActivityTimelineSkeleton() {
    return (
        <div className="study-activity-card" aria-busy="true" aria-label="Loading activity timeline">
            <div className="d-flex flex-column gap-3">
                {[1, 2, 3, 4].map((idx) => (
                    <div key={idx} className="d-flex align-items-start gap-3">
                        <div
                            className="cm-skeleton rounded-circle flex-shrink-0"
                            style={{ width: 34, height: 34 }}
                        />
                        <div className="flex-grow-1 min-w-0">
                            <div className="cm-skeleton rounded-2 mb-2" style={{ width: '55%', height: 16 }} />
                            <div className="cm-skeleton rounded-2" style={{ width: '35%', height: 12 }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * ActivityTimeline - Merged chronological feed of completed study-plan tasks
 * and practice sessions with client-side type filtering and all 4 UI states.
 */
export function ActivityTimeline({
    activities = [],
    isLoading = false,
    isFetching = false,
    isError = false,
    error = null,
    onRetry,
    onRefresh,
    onGoToSchedule,
}) {
    const [filter, setFilter] = useState('all');

    const sortedActivities = useMemo(() => {
        const list = Array.isArray(activities) ? [...activities] : [];
        return list.sort((a, b) => {
            const da = new Date(a?.activity_date || a?.occurred_at || a?.completed_at || a?.created_at || 0).getTime();
            const db = new Date(b?.activity_date || b?.occurred_at || b?.completed_at || b?.created_at || 0).getTime();
            return db - da;
        });
    }, [activities]);

    const filteredActivities = useMemo(() => {
        if (filter === 'all') return sortedActivities;
        return sortedActivities.filter((item) => {
            const type = item?.activity_type || item?.type;
            if (filter === ACTIVITY_TYPE.REVISION_TASK) {
                return type === ACTIVITY_TYPE.REVISION_TASK || type === 'study_plan_task';
            }
            return type === filter;
        });
    }, [sortedActivities, filter]);

    return (
        <div className="d-flex flex-column gap-3">
            {/* Header & Client-Side Type Filter */}
            <div className="study-activity-header-card">
                <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
                    <div className="min-w-0">
                        <h2 className="h6 fw-bold text-dark mb-1">Study Activity Timeline</h2>
                        <p className="text-secondary text-xs mb-0">
                            Chronological feed of your completed study-plan tasks and practice sessions.
                        </p>
                    </div>

                    <div className="d-flex align-items-center gap-2 flex-wrap">
                        {onRefresh && (
                            <Button
                                variant="white"
                                size="sm"
                                className="study-item-action-btn study-item-action-btn--neutral d-inline-flex align-items-center gap-1.5"
                                onClick={onRefresh}
                                disabled={isFetching}
                            >
                                <i
                                    className={`bi bi-arrow-repeat ${isFetching ? 'spin' : ''}`}
                                    aria-hidden="true"
                                />
                                <span>Refresh</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Filter Pills */}
                <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-3 border-top border-light-subtle">
                    {FILTER_OPTIONS.map((opt) => {
                        const isActive = filter === opt.key;
                        return (
                            <button
                                key={opt.key}
                                type="button"
                                onClick={() => setFilter(opt.key)}
                                className={`btn btn-sm study-activity-filter-pill d-inline-flex align-items-center gap-1.5 ${
                                    isActive ? 'is-active' : ''
                                }`}
                                aria-pressed={isActive}
                            >
                                <i className={`bi ${opt.icon}`} aria-hidden="true" />
                                <span>{opt.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 4 UI States */}
            {isLoading ? (
                <ActivityTimelineSkeleton />
            ) : isError ? (
                <ErrorState
                    title="Could not load study activity"
                    message={error?.message || 'Unable to retrieve your activity timeline right now.'}
                    onRetry={onRetry}
                />
            ) : sortedActivities.length === 0 ? (
                <div className="study-activity-card">
                    <EmptyState
                        icon="bi-clock-history"
                        title="No study activity recorded yet"
                        message="Complete tasks from your Study Schedule or finish a practice session to see your progress here."
                        actionLabel={onGoToSchedule ? 'Go to Study Schedule' : undefined}
                        onAction={onGoToSchedule}
                    />
                </div>
            ) : filteredActivities.length === 0 ? (
                <div className="study-activity-card text-center py-4">
                    <p className="text-secondary text-sm mb-2">
                        No matching entries for this filter yet.
                    </p>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFilter('all')}
                        className="study-item-action-btn study-item-action-btn--neutral d-inline-flex align-items-center gap-1.5"
                    >
                        <i className="bi bi-layers" aria-hidden="true" />
                        <span>Show All Activity</span>
                    </Button>
                </div>
            ) : (
                <div className="study-activity-card">
                    <div className="study-activity-rail">
                        {filteredActivities.map((entry, idx) => {
                            const entryType = entry?.activity_type || entry?.type;
                            const isPractice = entryType === ACTIVITY_TYPE.PRACTICE_SESSION;
                            const isTask =
                                entryType === ACTIVITY_TYPE.REVISION_TASK ||
                                entryType === 'study_plan_task';

                            const timestamp = formatActivityTimestamp(
                                entry?.activity_date ||
                                    entry?.occurred_at ||
                                    entry?.completed_at ||
                                    entry?.created_at
                            );

                            const accuracyValue =
                                entry?.accuracy_percentage ?? entry?.accuracy ?? entry?.score;
                            const formattedAccuracy = formatPercent(accuracyValue);
                            const totalQuestions = Number(entry?.total_questions);
                            const hasQuestionsCount =
                                Number.isFinite(totalQuestions) && totalQuestions > 0;

                            const taskMeta = isTask
                                ? PLAN_TASK_TYPE_META[entry?.task_type] ||
                                  PLAN_TASK_TYPE_META[PLAN_TASK_TYPE.REVIEW]
                                : null;
                            const durationText = formatMinutes(entry?.estimated_minutes);

                            const displayTitle = isTask
                                ? entry?.topic_title || entry?.title || 'Completed Study Task'
                                : entry?.title || entry?.topic_title || 'Practice Session';

                            return (
                                <div
                                    key={`${entryType || 'activity'}-${entry?.id || idx}`}
                                    className="study-activity-item"
                                >
                                    <div
                                        className={`study-activity-node ${
                                            isPractice
                                                ? 'study-activity-node--practice'
                                                : isTask
                                                ? 'study-activity-node--task'
                                                : 'study-activity-node--neutral'
                                        }`}
                                        aria-hidden="true"
                                    >
                                        <i
                                            className={`bi ${
                                                isPractice
                                                    ? 'bi-lightning-charge-fill'
                                                    : isTask
                                                    ? 'bi-check-circle-fill'
                                                    : 'bi-activity'
                                            }`}
                                        />
                                    </div>

                                    <div className="study-activity-content min-w-0 flex-grow-1">
                                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                                            <div className="d-flex flex-wrap align-items-center gap-1.5 min-w-0">
                                                {isPractice && (
                                                    <span className="badge rounded-pill study-activity-badge--practice d-inline-flex align-items-center gap-1.5">
                                                        <i className="bi bi-lightning-charge" aria-hidden="true" />
                                                        <span>Practice Session</span>
                                                    </span>
                                                )}
                                                {isTask && (
                                                    <>
                                                        <span className="badge rounded-pill study-activity-badge--task d-inline-flex align-items-center gap-1.5">
                                                            <i className="bi bi-check2-circle" aria-hidden="true" />
                                                            <span>Completed Task</span>
                                                        </span>
                                                        {taskMeta && (
                                                            <span
                                                                className={`badge rounded-pill text-2xs fw-semibold px-2 py-0.5 d-inline-flex align-items-center gap-1.5 ${taskMeta.badgeClass}`}
                                                            >
                                                                <i className={`bi ${taskMeta.icon}`} aria-hidden="true" />
                                                                <span>{taskMeta.label}</span>
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                                {!isPractice && !isTask && (
                                                    <span className="badge rounded-pill study-activity-badge--neutral d-inline-flex align-items-center gap-1.5">
                                                        <i className="bi bi-activity" aria-hidden="true" />
                                                        <span>{entryType || 'Activity'}</span>
                                                    </span>
                                                )}
                                            </div>

                                            {timestamp && (
                                                <span className="text-secondary text-2xs flex-shrink-0">
                                                    {timestamp}
                                                </span>
                                            )}
                                        </div>

                                        <div className="fw-semibold text-sm text-dark study-activity-title">
                                            {displayTitle}
                                        </div>

                                        <div className="d-flex flex-wrap align-items-center gap-2 mt-1.5">
                                            {isPractice && entry?.topic_title && (
                                                <span className="text-secondary text-2xs">
                                                    Topic: <strong className="text-dark fw-semibold">{entry.topic_title}</strong>
                                                </span>
                                            )}
                                            {isPractice && (formattedAccuracy || hasQuestionsCount) && (
                                                <span className="badge study-duration-pill rounded-pill text-2xs d-inline-flex align-items-center gap-1.5">
                                                    <i className="bi bi-bar-chart-line" aria-hidden="true" />
                                                    <span>
                                                        {[
                                                            formattedAccuracy ? `${formattedAccuracy} accuracy` : null,
                                                            hasQuestionsCount
                                                                ? `${totalQuestions} ${totalQuestions === 1 ? 'question' : 'questions'}`
                                                                : null,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(' • ')}
                                                    </span>
                                                </span>
                                            )}
                                            {isTask && durationText && (
                                                <span className="badge study-duration-pill rounded-pill text-2xs d-inline-flex align-items-center gap-1.5">
                                                    <i className="bi bi-clock" aria-hidden="true" />
                                                    <span>{durationText}</span>
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export default ActivityTimeline;
