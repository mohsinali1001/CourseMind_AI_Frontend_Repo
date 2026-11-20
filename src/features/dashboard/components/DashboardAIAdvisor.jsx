import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAgentDashboard } from '@/features/study-plan/hooks/useAgentDashboard';
import { useCurrentStudyPlan } from '@/features/study-plan/hooks/useCurrentStudyPlan';
import { COURSE_TAB, coursePath } from '@/constants/routes';

const COURSE_TOOLS = [
    { id: COURSE_TAB.DOCUMENTS, label: 'Docs', icon: 'bi-folder2-open', variant: 'primary' },
    { id: COURSE_TAB.SYLLABUS, label: 'Syllabus', icon: 'bi-diagram-3', variant: 'violet' },
    { id: COURSE_TAB.PAST_PAPERS, label: 'Papers', icon: 'bi-journal-text', variant: 'pink' },
    { id: COURSE_TAB.CHAT, label: 'AI Chat', icon: 'bi-stars', variant: 'violet' },
    { id: COURSE_TAB.PRACTICE, label: 'Practice', icon: 'bi-lightning-charge', variant: 'pink' },
    { id: COURSE_TAB.QUIZ_DUEL, label: 'Quiz Duel', icon: 'bi-grid-3x3-gap', variant: 'blue' },
    { id: COURSE_TAB.INSIGHTS, label: 'Insights', icon: 'bi-graph-up-arrow', variant: 'blue' },
    { id: COURSE_TAB.STUDY_PLAN, label: 'Plan', icon: 'bi-calendar-check', variant: 'primary' },
];

/**
 * DashboardAIAdvisor - Course-scoped AI advisor recommendations and 1-click tools launchpad.
 */
export default function DashboardAIAdvisor({ courses = [] }) {
    const [selectedCourseId, setSelectedCourseId] = useState('');

    // Active course fallback to first course
    const activeCourseId = useMemo(() => {
        if (selectedCourseId && courses.some((c) => c.id === selectedCourseId)) {
            return selectedCourseId;
        }
        return courses[0]?.id || '';
    }, [selectedCourseId, courses]);

    const activeCourse = useMemo(
        () => courses.find((c) => c.id === activeCourseId) || null,
        [courses, activeCourseId]
    );

    // Queries scoped to the active course
    const { nextAction, isLoading: isLoadingAdvisor } = useAgentDashboard(activeCourseId, {
        enabled: Boolean(activeCourseId),
    });

    const { items = [], hasPlan, isLoading: isLoadingPlan } = useCurrentStudyPlan(activeCourseId, {
        enabled: Boolean(activeCourseId),
    });

    // Compute study plan progress
    const planProgress = useMemo(() => {
        if (!items || items.length === 0) return { total: 0, completed: 0, pct: 0 };
        const completed = items.filter((item) => item.is_completed).length;
        const total = items.length;
        const pct = Math.round((completed / total) * 100);
        return { total, completed, pct };
    }, [items]);

    if (courses.length === 0) {
        return (
            <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs mb-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                    <div
                        className="rounded-3 d-flex align-items-center justify-content-center text-primary"
                        style={{ width: 36, height: 36, background: 'rgba(99, 102, 241, 0.1)' }}
                    >
                        <i className="bi bi-stars fs-5" />
                    </div>
                    <div>
                        <h2 className="h6 fw-bold text-dark mb-0">AI Study Advisor</h2>
                        <span className="text-secondary text-2xs">Autonomous recommendations</span>
                    </div>
                </div>
                <p className="text-secondary text-xs mb-0" style={{ lineHeight: 1.5 }}>
                    Create a course workspace to unlock AI study advice, prerequisite learning paths, and personalized revision schedules.
                </p>
            </div>
        );
    }

    return (
        <div className="card border border-light-subtle rounded-4 p-4 p-md-4.5 bg-white shadow-2xs mb-4 dashboard-ai-advisor">
            {/* Header with Course Picker */}
            <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom border-light-subtle flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                    <div
                        className="rounded-3 d-flex align-items-center justify-content-center text-primary flex-shrink-0"
                        style={{ width: 36, height: 36, background: 'rgba(99, 102, 241, 0.1)' }}
                        aria-hidden="true"
                    >
                        <i className="bi bi-stars fs-5" />
                    </div>
                    <div>
                        <h2 className="h6 fw-bold text-dark mb-0">AI Study Advisor</h2>
                        <span className="text-secondary text-2xs">Real-time academic guidance</span>
                    </div>
                </div>

                {/* Course Switcher */}
                {courses.length > 1 && (
                    <select
                        className="form-select form-select-sm text-xs py-1 px-2.5 rounded-3 border-light-subtle"
                        style={{ maxWidth: 170 }}
                        value={activeCourseId}
                        onChange={(e) => setSelectedCourseId(e.target.value)}
                        aria-label="Select course for AI recommendations"
                    >
                        {courses.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.course_code || c.title}
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {/* Active Course Label */}
            {activeCourse && (
                <div className="d-flex align-items-center justify-content-between text-2xs text-secondary mb-3">
                    <span className="fw-semibold text-dark text-truncate" style={{ maxWidth: 220 }}>
                        <i className="bi bi-book me-1 text-primary" aria-hidden="true" />
                        {activeCourse.title}
                    </span>
                    <span className="badge badge-soft-neutral rounded-pill text-3xs px-2 py-0.5">
                        Course Scoped
                    </span>
                </div>
            )}

            {/* Recommended Next Action (Utility Agent) */}
            <div className="mb-3.5">
                <div className="text-muted text-3xs text-uppercase letter-spacing-wider fw-bold mb-1.5">
                    Recommended Next Action
                </div>

                {isLoadingAdvisor ? (
                    <div className="p-3 rounded-3 bg-light border placeholder-glow">
                        <span className="placeholder rounded col-7 d-block mb-1" style={{ height: 16 }} />
                        <span className="placeholder rounded col-10 d-block" style={{ height: 12 }} />
                    </div>
                ) : nextAction ? (
                    <div className="p-3 rounded-3 border border-light-subtle bg-light-subtle shadow-2xs">
                        <div className="d-flex align-items-start justify-content-between gap-2 mb-1.5">
                            <span className="badge badge-soft-primary rounded-pill text-3xs fw-bold px-2 py-0.5">
                                Priority Focus
                            </span>
                            {nextAction.utility_score !== undefined && (
                                <span className="text-3xs text-muted font-monospace">
                                    Utility: {Math.round(nextAction.utility_score * 100)}%
                                </span>
                            )}
                        </div>

                        <div className="fw-bold text-xs text-dark mb-1">
                            {nextAction.topic_name || nextAction.topic_title || 'Revise Weak Topic'}
                        </div>

                        {nextAction.rationale && (
                            <p className="text-secondary text-2xs mb-2" style={{ lineHeight: 1.45 }}>
                                {nextAction.rationale}
                            </p>
                        )}

                        <div className="pt-1">
                            {nextAction.topic_id ? (
                                <Link
                                    to={`${coursePath(activeCourseId, COURSE_TAB.PRACTICE)}?topicId=${nextAction.topic_id}`}
                                    className="btn btn-sm btn-gradient text-xs py-1 px-2.5 rounded-2 d-inline-flex align-items-center gap-1 text-decoration-none shadow-2xs"
                                >
                                    <span>Practise Now</span>
                                    <i className="bi bi-arrow-right" aria-hidden="true" />
                                </Link>
                            ) : (
                                <Link
                                    to={coursePath(activeCourseId, COURSE_TAB.PRACTICE)}
                                    className="btn btn-sm btn-gradient text-xs py-1 px-2.5 rounded-2 d-inline-flex align-items-center gap-1 text-decoration-none shadow-2xs"
                                >
                                    <span>Go to Practice</span>
                                    <i className="bi bi-arrow-right" aria-hidden="true" />
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="p-3 rounded-3 bg-light border text-center">
                        <p className="text-secondary text-2xs mb-2">
                            No immediate weak topic flagged. Practise questions to calibrate agent recommendations.
                        </p>
                        <Link
                            to={coursePath(activeCourseId, COURSE_TAB.PRACTICE)}
                            className="btn btn-sm btn-white border text-xs py-1 px-2.5 rounded-2 shadow-2xs text-secondary hover-text-primary text-decoration-none"
                        >
                            Open Practice
                        </Link>
                    </div>
                )}
            </div>

            {/* Study Plan Status Tile */}
            <div className="mb-3.5">
                <div className="text-muted text-3xs text-uppercase letter-spacing-wider fw-bold mb-1.5">
                    Study Schedule Progress
                </div>

                {isLoadingPlan ? (
                    <div className="p-3 rounded-3 bg-light border placeholder-glow">
                        <span className="placeholder rounded col-8 d-block" style={{ height: 14 }} />
                    </div>
                ) : hasPlan ? (
                    <div className="p-3 rounded-3 border border-light-subtle bg-white shadow-2xs">
                        <div className="d-flex align-items-center justify-content-between text-2xs mb-1.5">
                            <span className="fw-semibold text-dark">
                                Daily Study Plan Active
                            </span>
                            <span className="fw-bold text-primary font-monospace">
                                {planProgress.pct}%
                            </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="progress mb-2" style={{ height: 6 }}>
                            <div
                                className="progress-bar bg-primary rounded-pill"
                                role="progressbar"
                                style={{ width: `${planProgress.pct}%` }}
                                aria-valuenow={planProgress.pct}
                                aria-valuemin="0"
                                aria-valuemax="100"
                            />
                        </div>

                        <div className="d-flex align-items-center justify-content-between text-2xs">
                            <span className="text-secondary text-3xs">
                                {planProgress.completed} of {planProgress.total} items done
                            </span>
                            <Link
                                to={coursePath(activeCourseId, COURSE_TAB.STUDY_PLAN)}
                                className="text-primary fw-semibold text-3xs text-decoration-none"
                            >
                                Continue Plan &rarr;
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="p-2.5 rounded-3 bg-light border text-center">
                        <span className="text-secondary text-2xs d-block mb-1">
                            No study plan generated yet for this course.
                        </span>
                        <Link
                            to={coursePath(activeCourseId, COURSE_TAB.STUDY_PLAN)}
                            className="text-primary fw-semibold text-2xs text-decoration-none"
                        >
                            + Generate AI Study Plan
                        </Link>
                    </div>
                )}
            </div>

            {/* Quick 1-Click Tools Launchpad */}
            <div>
                <div className="text-muted text-3xs text-uppercase letter-spacing-wider fw-bold mb-2">
                    Quick Tool Launchpad
                </div>

                <div className="row g-2">
                    {COURSE_TOOLS.map((tool) => (
                        <div key={tool.id} className="col-3">
                            <Link
                                to={coursePath(activeCourseId, tool.id)}
                                className="card h-100 border border-light-subtle rounded-3 p-2 text-center text-decoration-none hover-border-primary transition-all shadow-2xs bg-white"
                                title={`Open ${tool.label}`}
                            >
                                <span className={`icon-tile icon-tile--${tool.variant} mx-auto mb-1`} style={{ width: '2rem', height: '2rem', fontSize: '0.9rem' }}>
                                    <i className={`bi ${tool.icon}`} aria-hidden="true" />
                                </span>
                                <span className="text-dark fw-semibold text-3xs d-block text-truncate">
                                    {tool.label}
                                </span>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
