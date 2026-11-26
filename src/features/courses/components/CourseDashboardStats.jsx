import { formatPercent } from '@/utils/formatPercent';

/**
 * CourseDashboardStats - Top 4-card KPI summary strip for Course Overview.
 * Displays Course Coverage, Overall Mastery, Study Plan progress, and Practice Accuracy.
 */
export function CourseDashboardStats({ dashboard, isLoading = false }) {
    const coverage = dashboard?.coverage;
    const mastery = dashboard?.mastery;
    const revision = dashboard?.revision;
    const practice = dashboard?.practice;

    const totalTopics = coverage?.total_topics ?? 0;
    const coveredTopics = coverage?.covered_topics ?? 0;
    const coverageValue =
        totalTopics > 0
            ? formatPercent(coverage?.coverage_percentage, { fallback: '0%' })
            : '—';
    const coverageHelper =
        totalTopics > 0
            ? `${coveredTopics} of ${totalTopics} topics`
            : 'No syllabus topics yet';

    const masteryValue = formatPercent(mastery?.average_topic_accuracy, {
        fallback: '—',
    });
    const masteryHelper =
        mastery?.assessed_topics > 0
            ? `Across ${mastery.assessed_topics} assessed ${
                  mastery.assessed_topics === 1 ? 'topic' : 'topics'
              }`
            : 'No assessed topics yet';

    const totalTasks = revision?.total_tasks ?? 0;
    const completedTasks = revision?.completed_tasks ?? 0;
    const planPct =
        totalTasks > 0
            ? formatPercent(revision?.completion_percentage, { fallback: '0%' })
            : null;

    const totalQuestions = practice?.total_questions ?? 0;
    const correctAnswers = practice?.correct_answers ?? 0;
    const practiceValue = formatPercent(practice?.overall_accuracy, {
        fallback: '—',
    });
    const practiceHelper =
        totalQuestions > 0
            ? `${correctAnswers} / ${totalQuestions} correct`
            : 'No practice attempts yet';

    if (isLoading) {
        return (
            <section className="course-kpi-strip" aria-busy="true" aria-label="Loading course metrics">
                {[1, 2, 3, 4].map((idx) => (
                    <div key={idx} className="course-kpi-card">
                        <div className="cm-skeleton rounded-2 mb-2" style={{ width: '55%', height: 12 }} />
                        <div className="cm-skeleton rounded-2 mb-2" style={{ width: '40%', height: 24 }} />
                        <div className="cm-skeleton rounded-2" style={{ width: '70%', height: 12 }} />
                    </div>
                ))}
            </section>
        );
    }

    return (
        <section className="course-kpi-strip" aria-label="Course readiness summary">
            {/* 1. Course Coverage */}
            <div className="course-kpi-card">
                <div className="course-kpi-card__top">
                    <span className="course-kpi-card__label">Course Coverage</span>
                    <i className="bi bi-book text-primary" aria-hidden="true" />
                </div>
                <div className="course-kpi-card__value">{coverageValue}</div>
                <div className="course-kpi-card__helper text-truncate">{coverageHelper}</div>
            </div>

            {/* 2. Overall Mastery */}
            <div className="course-kpi-card">
                <div className="course-kpi-card__top">
                    <span className="course-kpi-card__label">Overall Mastery</span>
                    <i className="bi bi-patch-check course-kpi-card__icon--purple" aria-hidden="true" />
                </div>
                <div className="course-kpi-card__value">{masteryValue}</div>
                <div className="course-kpi-card__helper text-truncate">{masteryHelper}</div>
            </div>

            {/* 3. Study Plan */}
            <div className="course-kpi-card">
                <div className="course-kpi-card__top">
                    <span className="course-kpi-card__label">Study Plan</span>
                    <i className="bi bi-calendar2-check text-primary" aria-hidden="true" />
                </div>
                <div className="course-kpi-card__value d-flex align-items-center gap-2 flex-wrap">
                    <span>{totalTasks > 0 ? `${completedTasks} / ${totalTasks}` : '—'}</span>
                    {planPct && (
                        <span className="badge rounded-pill course-kpi-card__pill">
                            {planPct}
                        </span>
                    )}
                </div>
                <div className="course-kpi-card__helper text-truncate">
                    {totalTasks > 0 ? 'Tasks completed' : 'No active study plan'}
                </div>
            </div>

            {/* 4. Practice Accuracy */}
            <div className="course-kpi-card">
                <div className="course-kpi-card__top">
                    <span className="course-kpi-card__label">Practice Accuracy</span>
                    <i className="bi bi-bullseye course-kpi-card__icon--rose" aria-hidden="true" />
                </div>
                <div className="course-kpi-card__value">{practiceValue}</div>
                <div className="course-kpi-card__helper text-truncate">{practiceHelper}</div>
            </div>
        </section>
    );
}

export default CourseDashboardStats;
