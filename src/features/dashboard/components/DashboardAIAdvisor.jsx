import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAgentDashboard } from '@/features/study-plan/hooks/useAgentDashboard';
import { useCurrentStudyPlan } from '@/features/study-plan/hooks/useCurrentStudyPlan';
import { COURSE_TAB, coursePath } from '@/constants/routes';

const COURSE_TOOLS = [
    { id: COURSE_TAB.DOCUMENTS, label: 'Documents', icon: 'bi-folder2-open', variant: 'primary' },
    { id: COURSE_TAB.SYLLABUS, label: 'Syllabus', icon: 'bi-diagram-3', variant: 'violet' },
    { id: COURSE_TAB.PAST_PAPERS, label: 'Past Papers', icon: 'bi-journal-text', variant: 'pink' },
    { id: COURSE_TAB.CHAT, label: 'AI Chat', icon: 'bi-stars', variant: 'violet' },
    { id: COURSE_TAB.PRACTICE, label: 'Practice', icon: 'bi-lightning-charge', variant: 'pink' },
    { id: COURSE_TAB.QUIZ_DUEL, label: 'Quiz Duel', icon: 'bi-grid-3x3-gap', variant: 'blue' },
    { id: COURSE_TAB.INSIGHTS, label: 'Insights', icon: 'bi-graph-up-arrow', variant: 'blue' },
    { id: COURSE_TAB.STUDY_PLAN, label: 'Study Plan', icon: 'bi-calendar-check', variant: 'primary' },
];

/**
 * Normalizes backend utility scores (either 0..1 or 0..100) into an integer 0..100 percentage.
 */
function normalizeUtilityPercent(rawScore) {
    if (rawScore === null || rawScore === undefined || rawScore === '') return null;
    const num = Number(rawScore);
    if (!Number.isFinite(num)) return null;
    const scaled = num > 0 && num <= 1 ? num * 100 : num;
    return Math.min(100, Math.max(0, Math.round(scaled)));
}

/**
 * DashboardAIAdvisor - Course-scoped AI advisor recommendations and 1-click tools launchpad.
 */
export default function DashboardAIAdvisor({ courses = [] }) {
    const [selectedCourseId, setSelectedCourseId] = useState('');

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

    const { nextAction, isLoading: isLoadingAdvisor } = useAgentDashboard(activeCourseId, {
        enabled: Boolean(activeCourseId),
    });

    const { items = [], hasPlan, isLoading: isLoadingPlan } = useCurrentStudyPlan(activeCourseId, {
        enabled: Boolean(activeCourseId),
    });

    const planProgress = useMemo(() => {
        if (!items || items.length === 0) return { total: 0, completed: 0, pct: 0 };
        const completed = items.filter((item) => item.is_completed).length;
        const total = items.length;
        const pct = Math.round((completed / total) * 100);
        return { total, completed, pct };
    }, [items]);

    const utilityPct = normalizeUtilityPercent(
        nextAction?.utility_score ?? nextAction?.score
    );

    if (courses.length === 0) {
        return (
            <div className="cm-dash-card p-4 mb-4 dashboard-ai-advisor">
                <div className="advisor-header">
                    <div className="d-flex align-items-center gap-2">
                        <div className="advisor-header__icon" aria-hidden="true">
                            <i className="bi bi-stars" />
                        </div>
                        <div>
                            <h2 className="advisor-header__title">AI Study Advisor</h2>
                            <span className="advisor-header__subtitle">Autonomous recommendations</span>
                        </div>
                    </div>
                </div>
                <p className="text-secondary mb-0" style={{ fontSize: '0.8125rem', lineHeight: 1.5 }}>
                    Create a course workspace to unlock AI study advice, prerequisite learning paths, and personalized revision schedules.
                </p>
            </div>
        );
    }

    return (
        <div className="cm-dash-card p-4 mb-4 dashboard-ai-advisor">
            {/* Header with Course Picker */}
            <div className="advisor-header">
                <div className="d-flex align-items-center gap-2 min-w-0">
                    <div className="advisor-header__icon" aria-hidden="true">
                        <i className="bi bi-stars" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="advisor-header__title">AI Study Advisor</h2>
                        <span className="advisor-header__subtitle">Real-time academic guidance</span>
                    </div>
                </div>

                {courses.length > 1 && (
                    <select
                        className="form-select form-select-sm advisor-course-select"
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
                <div className="advisor-course-bar">
                    <span className="advisor-course-bar__name">
                        <i className="bi bi-book text-primary flex-shrink-0" aria-hidden="true" />
                        <span className="text-truncate">{activeCourse.title}</span>
                    </span>
                    <span className="advisor-scope-pill">Course Scoped</span>
                </div>
            )}

            {/* Recommended Next Action */}
            <div className="advisor-section">
                <div className="advisor-section__label">Recommended Next Action</div>

                {isLoadingAdvisor ? (
                    <div className="p-3 rounded-3 bg-light border placeholder-glow">
                        <span className="placeholder rounded col-7 d-block mb-1" style={{ height: 16 }} />
                        <span className="placeholder rounded col-10 d-block" style={{ height: 12 }} />
                    </div>
                ) : nextAction ? (
                    <div className="advisor-action-card">
                        <div className="advisor-action-card__meta">
                            <span className="advisor-focus-badge">Priority Focus</span>
                            {utilityPct !== null && (
                                <span className="advisor-utility-pill font-monospace">
                                    Utility: {utilityPct}%
                                </span>
                            )}
                        </div>

                        <div className="advisor-action-card__topic">
                            {nextAction.topic_name || nextAction.topic_title || 'Revise Weak Topic'}
                        </div>

                        {nextAction.rationale && (
                            <p className="advisor-action-card__rationale">
                                {nextAction.rationale}
                            </p>
                        )}

                        <div className={!nextAction.rationale ? 'mt-2' : undefined}>
                            <Link
                                to={
                                    nextAction.topic_id
                                        ? `${coursePath(activeCourseId, COURSE_TAB.PRACTICE)}?topicId=${nextAction.topic_id}`
                                        : coursePath(activeCourseId, COURSE_TAB.PRACTICE)
                                }
                                className="dashboard-primary-cta"
                            >
                                <span>{nextAction.topic_id ? 'Practice Now' : 'Go to Practice'}</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="advisor-empty-panel">
                        <p className="advisor-empty-panel__text">
                            No immediate weak topic flagged. Practice questions to calibrate agent recommendations.
                        </p>
                        <Link
                            to={coursePath(activeCourseId, COURSE_TAB.PRACTICE)}
                            className="dashboard-secondary-btn py-1 px-3"
                            style={{ fontSize: '0.78125rem' }}
                        >
                            <span>Open Practice</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>
                )}
            </div>

            {/* Study Plan Status Tile */}
            <div className="advisor-section">
                <div className="advisor-section__label">Study Schedule Progress</div>

                {isLoadingPlan ? (
                    <div className="p-3 rounded-3 bg-light border placeholder-glow">
                        <span className="placeholder rounded col-8 d-block" style={{ height: 14 }} />
                    </div>
                ) : hasPlan ? (
                    <div className="advisor-plan-card">
                        <div className="advisor-plan-card__top">
                            <span className="advisor-plan-card__title">Daily Study Plan Active</span>
                            <span className="advisor-plan-card__pct font-monospace">
                                {planProgress.pct}%
                            </span>
                        </div>

                        <div className="progress advisor-plan-card__progress">
                            <div
                                className="progress-bar bg-primary rounded-pill"
                                role="progressbar"
                                style={{ width: `${planProgress.pct}%` }}
                                aria-valuenow={planProgress.pct}
                                aria-valuemin="0"
                                aria-valuemax="100"
                            />
                        </div>

                        <div className="advisor-plan-card__footer">
                            <span className="advisor-plan-card__count">
                                {planProgress.completed} of {planProgress.total} items done
                            </span>
                            <Link
                                to={coursePath(activeCourseId, COURSE_TAB.STUDY_PLAN)}
                                className="advisor-plan-card__link"
                            >
                                <span>Continue Plan</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="advisor-empty-panel">
                        <span className="advisor-empty-panel__text d-block">
                            No study plan generated yet for this course.
                        </span>
                        <Link
                            to={coursePath(activeCourseId, COURSE_TAB.STUDY_PLAN)}
                            className="advisor-plan-card__link"
                        >
                            <span>Generate AI Study Plan</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>
                )}
            </div>

            {/* Quick 1-Click Tools Launchpad (2-Column Horizontal Tiles) */}
            <div>
                <div className="advisor-section__label">Quick Tool Launchpad</div>

                <div className="dashboard-launchpad-grid">
                    {COURSE_TOOLS.map((tool) => (
                        <Link
                            key={tool.id}
                            to={coursePath(activeCourseId, tool.id)}
                            className="dashboard-launchpad-tile"
                            title={`Open ${tool.label}`}
                        >
                            <span className={`icon-tile icon-tile--${tool.variant} dashboard-launchpad-icon`}>
                                <i className={`bi ${tool.icon}`} aria-hidden="true" />
                            </span>
                            <span className="text-truncate">{tool.label}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
