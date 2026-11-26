import Button from '@/components/ui/Button';
import { STUDY_VIEW_MODE } from '../constants';
import { formatExamDate } from '@/utils/examDate';

/**
 * StudyPlanWorkspaceHeader - Hero workspace header for Study Plan & AI Agents.
 * Standardized with AI Chat and Practice headers for SaaS visual consistency.
 */
export default function StudyPlanWorkspaceHeader({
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
        <div className="card border-0 rounded-4 p-4 p-md-4.5 bg-white shadow-2xs mb-4 study-plan-workspace-header position-relative overflow-hidden">
            {/* Top decorative gradient hairline */}
            <div
                className="position-absolute top-0 start-0 end-0"
                style={{
                    height: 3,
                    background: 'var(--cm-gradient, linear-gradient(135deg, #6366f1 0%, #a855f7 100%))',
                }}
            />

            <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 pb-3.5 border-bottom border-light-subtle">
                <div className="d-flex align-items-start gap-3 min-w-0">
                    <div
                        className="rounded-3 d-flex align-items-center justify-content-center text-primary flex-shrink-0"
                        style={{
                            width: 46,
                            height: 46,
                            background: 'rgba(99, 102, 241, 0.1)',
                        }}
                        aria-hidden="true"
                    >
                        <i className="bi bi-calendar2-check-fill fs-4" />
                    </div>

                    <div className="min-w-0">
                        <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                            <h1 className="h5 fw-bold text-dark mb-0 letter-spacing-tight">
                                Study Plan & AI Autonomous Agents
                            </h1>
                            <span className="badge badge-soft-primary rounded-pill text-2xs fw-semibold px-2.5 py-1 d-inline-flex align-items-center gap-1">
                                <i className="bi bi-stars" aria-hidden="true" />
                                Goal-Based AI
                            </span>
                            {formattedExamDate ? (
                                <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1 d-inline-flex align-items-center gap-1">
                                    <i className="bi bi-calendar-event text-primary" aria-hidden="true" />
                                    Exam: {formattedExamDate}
                                    {daysToExam != null && ` (${daysToExam}d left)`}
                                </span>
                            ) : (
                                <span className="badge badge-soft-warning rounded-pill text-2xs px-2.5 py-1">
                                    No exam date set
                                </span>
                            )}
                        </div>
                        <p className="text-secondary text-xs mb-0" style={{ maxWidth: '44rem', lineHeight: 1.5 }}>
                            Intelligent academic recommendations and goal-driven daily preparation schedule
                            computed by Simple Reflex, Model-Based, and Utility agents.
                        </p>
                    </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-shrink-0 ms-lg-auto">
                    {onRefresh && (
                        <Button
                            variant="white"
                            size="sm"
                            className="text-xs px-2.5 py-2 border border-light-subtle shadow-2xs text-secondary d-inline-flex align-items-center gap-1.5"
                            onClick={onRefresh}
                            disabled={isFetching}
                            title="Refresh agent recommendations"
                        >
                            <i
                                className={`bi bi-arrow-repeat ${isFetching ? 'spin' : ''}`}
                                aria-hidden="true"
                            />
                            <span className="d-none d-sm-inline">Refresh</span>
                        </Button>
                    )}

                    <Button
                        variant="gradient"
                        size="sm"
                        className="text-xs px-3.5 py-2 shadow-sm d-inline-flex align-items-center gap-1.5"
                        onClick={onOpenGenerate}
                        disabled={isGenerating}
                        isLoading={isGenerating}
                        title="Generate or update study plan"
                    >
                        <i className="bi bi-magic" aria-hidden="true" />
                        <span>{hasPlan ? 'Regenerate Plan' : 'Generate Plan'}</span>
                    </Button>
                </div>
            </div>

            {/* Sub-tab Navigation Strip */}
            <div className="pt-3 d-flex align-items-center justify-content-between gap-3 flex-wrap">
                <div
                    className="nav nav-pills bg-light p-1 rounded-3 border border-light-subtle d-inline-flex"
                    role="tablist"
                >
                    <button
                        type="button"
                        className={`nav-link text-xs fw-semibold px-3.5 py-1.5 rounded-3 d-inline-flex align-items-center gap-2 border-0 ${
                            activeTab === STUDY_VIEW_MODE.SCHEDULE
                                ? 'active bg-white text-primary shadow-2xs'
                                : 'text-secondary hover-text-dark bg-transparent'
                        }`}
                        onClick={() => onChangeTab(STUDY_VIEW_MODE.SCHEDULE)}
                        role="tab"
                        aria-selected={activeTab === STUDY_VIEW_MODE.SCHEDULE}
                    >
                        <i className="bi bi-calendar-check" aria-hidden="true" />
                        <span>Daily Study Schedule</span>
                        {hasPlan && totalCount > 0 && (
                            <span className="badge badge-soft-primary rounded-pill text-2xs px-1.5 py-0.5">
                                {completedCount}/{totalCount}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        className={`nav-link text-xs fw-semibold px-3.5 py-1.5 rounded-3 d-inline-flex align-items-center gap-2 border-0 ${
                            activeTab === STUDY_VIEW_MODE.ADVISOR
                                ? 'active bg-white text-primary shadow-2xs'
                                : 'text-secondary hover-text-dark bg-transparent'
                        }`}
                        onClick={() => onChangeTab(STUDY_VIEW_MODE.ADVISOR)}
                        role="tab"
                        aria-selected={activeTab === STUDY_VIEW_MODE.ADVISOR}
                    >
                        <i className="bi bi-robot" aria-hidden="true" />
                        <span>AI Study Advisor</span>
                        {alertsCount > 0 && (
                            <span className="badge badge-soft-danger rounded-pill text-2xs px-1.5 py-0.5">
                                {alertsCount}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        className={`nav-link text-xs fw-semibold px-3.5 py-1.5 rounded-3 d-inline-flex align-items-center gap-2 border-0 ${
                            activeTab === STUDY_VIEW_MODE.ACTIVITY
                                ? 'active bg-white text-primary shadow-2xs'
                                : 'text-secondary hover-text-dark bg-transparent'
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
                    <div className="text-secondary text-2xs d-none d-md-flex align-items-center gap-2">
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
