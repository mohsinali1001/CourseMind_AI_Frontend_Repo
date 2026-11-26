import { Link } from 'react-router-dom';
import { coursePath, COURSE_TAB } from '@/constants/routes';

/**
 * TopicInsightsHeader - Harmonized header with AI Analytics badge, exam date capsule, and Refresh CTA.
 */
export default function TopicInsightsHeader({
    courseId,
    course,
    examDate,
    daysToExam,
    isFetching,
    onRefresh,
}) {
    const effectiveExamDate = examDate || course?.exam_date;
    const formattedDate = effectiveExamDate
        ? new Date(effectiveExamDate).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : null;

    let examBadgeContent = null;
    if (daysToExam != null) {
        if (daysToExam > 1) {
            examBadgeContent = { text: `${daysToExam} days left`, variant: 'primary' };
        } else if (daysToExam === 1) {
            examBadgeContent = { text: 'Exam tomorrow', variant: 'warning' };
        } else if (daysToExam === 0) {
            examBadgeContent = { text: 'Exam today', variant: 'danger' };
        } else {
            examBadgeContent = { text: 'Exam passed', variant: 'neutral' };
        }
    }

    return (
        <div className="insights-header">
            <div>
                <div className="d-flex align-items-center gap-2.5 mb-1.5 flex-wrap">
                    <h1 className="h4 fw-bold text-dark mb-0 letter-spacing-tight">
                        Topic Insights
                    </h1>
                    <span className="badge badge-soft-primary insights-ai-badge">
                        <i className="bi bi-graph-up-arrow" aria-hidden="true" />
                        <span>AI Analytics</span>
                    </span>
                </div>
                <p className="text-secondary text-xs mb-0" style={{ maxWidth: '38rem', lineHeight: 1.5 }}>
                    Identify syllabus topics that are weak, appear most frequently in previous exams, or require practice before test day.
                </p>
            </div>

            <div className="d-flex flex-wrap align-items-center" style={{ gap: 10 }}>
                {effectiveExamDate ? (
                    <div className="insights-exam-capsule">
                        <i className="bi bi-calendar3 text-primary" aria-hidden="true" />
                        <span className="text-dark fw-semibold">{formattedDate}</span>
                        {examBadgeContent && (
                            <span className={`badge badge-soft-${examBadgeContent.variant} rounded-pill px-2 py-0.5 text-2xs fw-semibold`}>
                                {examBadgeContent.text}
                            </span>
                        )}
                    </div>
                ) : (
                    <Link
                        to={coursePath(courseId, COURSE_TAB.OVERVIEW)}
                        className="insights-exam-capsule text-decoration-none text-dark fw-medium"
                        title="Set exam date in Overview"
                    >
                        <i className="bi bi-calendar-plus text-muted" aria-hidden="true" />
                        <span>Set Exam Date</span>
                    </Link>
                )}

                <button
                    type="button"
                    className="insights-refresh-btn"
                    onClick={onRefresh}
                    disabled={isFetching}
                    title="Refresh topic stats"
                >
                    <i
                        className={`bi bi-arrow-clockwise text-primary ${isFetching ? 'spin' : ''}`}
                        aria-hidden="true"
                    />
                    <span>{isFetching ? 'Refreshing...' : 'Refresh'}</span>
                </button>
            </div>
        </div>
    );
}
