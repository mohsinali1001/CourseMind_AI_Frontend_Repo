import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { STUDY_VIEW_MODE } from '../constants';
import { formatExamDate } from '@/utils/examDate';

/**
 * StudyPlanWorkspaceHeader - Hero workspace header for Study Plan & AI Agents.
 */
export default function StudyPlanWorkspaceHeader({
    courseId,
    activeTab,
    onChangeTab,
    alertsCount = 0,
    hasPlan = false,
    completedCount = 0,
    totalCount = 0,
    examDate = null,
    daysToExam = null,
    onOpenGenerate,
    isGenerating = false,
    onRefresh,
    isFetching = false,
}) {
    const formattedExamDate = formatExamDate(examDate);

    return (
        <div className="study-plan-workspace-header mb-4">
            <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 pb-3 border-bottom border-light-subtle">
                <div className="d-flex align-items-start gap-3 min-w-0">
                    <div className="study-plan-workspace-header__icon flex-shrink-0" aria-hidden="true">
                        <i className="bi bi-calendar2-check-fill" />
                    </div>

                    <div className="min-w-0">
                        <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                            <h1 className="h5 fw-bold text-dark mb-0 letter-spacing-tight">
                                Study Plan &amp; AI Autonomous Agents
                            </h1>
                            <span className="study-header-pill study-header-pill--primary">
                                <i className="bi bi-stars" aria-hidden="true" />
                                <span>Goal-Based AI</span>
                            </span>
                            {formattedExamDate ? (
                                <span className="study-header-pill study-header-pill--neutral">
                                    <i className="bi bi-calendar-event text-primary" aria-hidden="true" />
                                    <span>
                                        Exam: {formattedExamDate}
                                        {daysToExam != null ? ` (${daysToExam}d left)` : ''}
                                    </span>
                                </span>
                            ) : (
                                <span className="study-header-pill study-header-pill--warning">
                                    <i className="bi bi-exclamation-circle" aria-hidden="true" />
                                    <span>No exam date set</span>
                                </span>
                            )}
                        </div>
                        <p className="text-secondary text-xs mb-0" style={{ maxWidth: '44rem', lineHeight: 1.5 }}>
                            Intelligent academic recommendations and goal-driven daily preparation schedule
                            computed by Simple Reflex, Model-Based, and Utility agents.
                        </p>
                        {courseId ? (
                            <div className="d-flex flex-wrap align-items-center gap-2 mt-1.5 text-2xs text-secondary">
                                <span>Inspect ML insights:</span>
                                <Link
                                    to={`${coursePath(courseId, COURSE_TAB.INSIGHTS)}?view=readiness`}
                                    className="text-primary fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
                                >
                                    <i className="bi bi-speedometer2" aria-hidden="true" />
                                    <span>Topic Readiness</span>
                                </Link>
                                <span aria-hidden="true">&middot;</span>
                                <Link
                                    to={`${coursePath(courseId, COURSE_TAB.INSIGHTS)}?view=patterns`}
                                    className="text-primary fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
                                >
                                    <i className="bi bi-diagram-3" aria-hidden="true" />
                                    <span>Learning Patterns</span>
                                </Link>
                            </div>
                        ) : null}
                    </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap flex-shrink-0 ms-lg-auto">
                    {onRefresh && (
                        <button
                            type="button"
                            className="study-header-btn study-header-btn--secondary"
                            onClick={onRefresh}
                            disabled={isFetching}
                            title="Refresh study plan and recommendations"
                        >
                            <i
                                className={`bi bi-arrow-repeat ${isFetching ? 'spin' : ''}`}
                                aria-hidden="true"
                            />
                            <span>Refresh</span>
                        </button>
                    )}

                    <button
                        type="button"
                        className="study-header-btn study-header-btn--primary"
                        onClick={onOpenGenerate}
                        disabled={isGenerating}
                        title="Generate or update study plan"
                    >
                        {isGenerating ? (
                            <span
                                className="spinner-border spinner-border-sm"
                                style={{ width: 14, height: 14, borderWidth: 2 }}
                                aria-hidden="true"
                            />
                        ) : (
                            <i className="bi bi-magic" aria-hidden="true" />
                        )}
                        <span>{hasPlan ? 'Regenerate Plan' : 'Generate Plan'}</span>
                    </button>
                </div>
            </div>

            {/* Sub-tab Navigation Strip */}
            <div className="pt-3 d-flex align-items-center justify-content-between gap-3 flex-wrap">
                <div className="study-segmented-tabs" role="tablist">
                    <button
                        type="button"
                        className={`study-segmented-tab ${
                            activeTab === STUDY_VIEW_MODE.SCHEDULE ? 'is-active' : ''
                        }`}
                        onClick={() => onChangeTab(STUDY_VIEW_MODE.SCHEDULE)}
                        role="tab"
                        aria-selected={activeTab === STUDY_VIEW_MODE.SCHEDULE}
                    >
                        <i className="bi bi-calendar-check" aria-hidden="true" />
                        <span>Study Schedule</span>
                        {hasPlan && totalCount > 0 && (
                            <span className="study-segmented-tab__badge">
                                {completedCount}/{totalCount}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        className={`study-segmented-tab ${
                            activeTab === STUDY_VIEW_MODE.ADVISOR ? 'is-active' : ''
                        }`}
                        onClick={() => onChangeTab(STUDY_VIEW_MODE.ADVISOR)}
                        role="tab"
                        aria-selected={activeTab === STUDY_VIEW_MODE.ADVISOR}
                    >
                        <i className="bi bi-robot" aria-hidden="true" />
                        <span>AI Advisor</span>
                        {alertsCount > 0 && (
                            <span className="study-segmented-tab__badge is-danger">
                                {alertsCount}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        className={`study-segmented-tab ${
                            activeTab === STUDY_VIEW_MODE.ACTIVITY ? 'is-active' : ''
                        }`}
                        onClick={() => onChangeTab(STUDY_VIEW_MODE.ACTIVITY)}
                        role="tab"
                        aria-selected={activeTab === STUDY_VIEW_MODE.ACTIVITY}
                    >
                        <i className="bi bi-clock-history" aria-hidden="true" />
                        <span>Activity</span>
                    </button>
                </div>

                {hasPlan && totalCount > 0 && (
                    <div className="text-secondary text-2xs d-none d-md-inline-flex align-items-center gap-1.5">
                        <i className="bi bi-info-circle text-primary" aria-hidden="true" />
                        <span>
                            Tick items as you complete study sessions to advance your readiness progress.
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
