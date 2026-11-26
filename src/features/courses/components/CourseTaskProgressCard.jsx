import { Link } from 'react-router-dom';
import ErrorState from '@/components/shared/ErrorState';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';

/**
 * CourseTaskProgressCard - Displays active study plan task completion and
 * real backend status counts (Done, Pending, Skipped).
 */
export function CourseTaskProgressCard({
    courseId,
    revision,
    isLoading = false,
    isError = false,
    error = null,
    onRetry,
}) {
    const totalTasks = revision?.total_tasks ?? 0;
    const completedTasks = revision?.completed_tasks ?? 0;
    const pendingTasks = revision?.pending_tasks ?? 0;
    const skippedTasks = revision?.skipped_tasks ?? 0;
    const completionPct = Number(revision?.completion_percentage ?? 0);
    const hasPlan = Boolean(revision?.active_plan_id) || totalTasks > 0;

    return (
        <section className="course-dash-card">
            <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                <div className="min-w-0">
                    <h2 className="h6 fw-bold text-dark mb-1">Study Plan Progress</h2>
                    <p className="text-secondary text-xs mb-0">
                        Active revision schedule completion
                    </p>
                </div>
                <Link
                    to={coursePath(courseId, COURSE_TAB.STUDY_PLAN)}
                    className="course-dash-link d-inline-flex align-items-center gap-1.5 flex-shrink-0"
                >
                    <span>Open Timeline</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
            </div>

            {isLoading ? (
                <div aria-busy="true">
                    <div className="cm-skeleton rounded-2 mb-2" style={{ width: '60%', height: 14 }} />
                    <div className="cm-skeleton rounded-pill mb-3" style={{ width: '100%', height: 8 }} />
                    <div className="course-plan-tiles">
                        {[1, 2, 3].map((idx) => (
                            <div key={idx} className="course-mastery-tile">
                                <div className="cm-skeleton rounded-2 mb-1" style={{ width: '50%', height: 10 }} />
                                <div className="cm-skeleton rounded-2" style={{ width: '40%', height: 16 }} />
                            </div>
                        ))}
                    </div>
                </div>
            ) : isError ? (
                <ErrorState
                    title="Could not load study plan progress"
                    message={getAiErrorMessage(error)}
                    onRetry={onRetry}
                />
            ) : !hasPlan ? (
                <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                    <p className="text-sm fw-semibold text-dark mb-1">No active study plan yet</p>
                    <p className="text-2xs text-secondary mb-3">
                        Generate a goal-based daily schedule anchored to your exam date.
                    </p>
                    <Link
                        to={coursePath(courseId, COURSE_TAB.STUDY_PLAN)}
                        className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1.5 course-dash-btn"
                    >
                        <i className="bi bi-calendar2-plus" aria-hidden="true" />
                        <span>Create Study Plan</span>
                    </Link>
                </div>
            ) : (
                <>
                    <div className="d-flex align-items-baseline justify-content-between gap-2 mb-2">
                        <span className="fw-bold text-sm text-dark">
                            {completedTasks} of {totalTasks} Tasks Completed
                        </span>
                        <span className="fw-bold text-sm text-primary">
                            {formatPercent(completionPct, { fallback: '0%' })}
                        </span>
                    </div>

                    <div
                        className="progress mb-3"
                        style={{ height: 8, backgroundColor: '#F1F4F9', borderRadius: 999 }}
                        role="progressbar"
                        aria-valuenow={Math.round(completionPct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Study plan task completion"
                    >
                        <div
                            className="progress-bar bg-primary"
                            style={{ width: `${Math.min(100, Math.max(0, completionPct))}%`, borderRadius: 999 }}
                        />
                    </div>

                    <div className="course-plan-tiles">
                        <div className="course-mastery-tile">
                            <div className="text-2xs text-secondary fw-semibold mb-0.5">Done</div>
                            <div className="fw-bold text-sm text-dark">{completedTasks}</div>
                        </div>
                        <div className="course-mastery-tile">
                            <div className="text-2xs text-secondary fw-semibold mb-0.5">Remaining</div>
                            <div className="fw-bold text-sm text-dark">{pendingTasks}</div>
                        </div>
                        <div className="course-mastery-tile">
                            <div className="text-2xs text-secondary fw-semibold mb-0.5">Skipped</div>
                            <div className="fw-bold text-sm text-dark">{skippedTasks}</div>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
}

export default CourseTaskProgressCard;
