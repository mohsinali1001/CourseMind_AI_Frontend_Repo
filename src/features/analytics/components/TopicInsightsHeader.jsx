import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { coursePath, COURSE_TAB } from '@/constants/routes';

/**
 * Redesigned Topic Insights Header.
 * Left: Title, AI Analytics badge, and clear descriptive subtitle.
 * Right: Exam date indicator, days remaining badge, and consistent refresh action.
 */
export default function TopicInsightsHeader({
    courseId,
    course,
    examDate,
    daysToExam,
    isFetching,
    onRefresh,
}) {
    // Exam date can come from stats payload or course workspace context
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
            examBadgeContent = { text: `${daysToExam} days until exam`, variant: 'primary', icon: 'bi-clock-history' };
        } else if (daysToExam === 1) {
            examBadgeContent = { text: 'Exam tomorrow', variant: 'warning', icon: 'bi-alarm' };
        } else if (daysToExam === 0) {
            examBadgeContent = { text: 'Exam today', variant: 'danger', icon: 'bi-alarm-fill' };
        } else {
            examBadgeContent = { text: 'Exam passed', variant: 'neutral', icon: 'bi-calendar-check' };
        }
    }

    return (
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 mb-4">
            <div>
                <div className="d-flex align-items-center gap-2.5 mb-1.5 flex-wrap">
                    <h1 className="h4 fw-bold text-dark mb-0 letter-spacing-tight">Topic Insights</h1>
                    <span className="badge badge-soft-primary text-2xs rounded-pill px-2.5 py-1 fw-semibold d-inline-flex align-items-center gap-1.5 shadow-2xs">
                        <i className="bi bi-graph-up-arrow" aria-hidden="true" />
                        AI Analytics
                    </span>
                </div>
                <p className="text-secondary text-xs mb-0" style={{ maxWidth: '38rem', lineHeight: 1.5 }}>
                    Identify syllabus topics that are weak, appear most frequently in previous exams, or require practice before test day.
                </p>
            </div>

            <div className="d-flex align-items-center gap-2.5 flex-wrap">
                {effectiveExamDate ? (
                    <div className="d-flex align-items-center gap-2 px-3 py-1.5 rounded-3 bg-white border border-light-subtle shadow-2xs">
                        <i className="bi bi-calendar3 text-primary text-xs" aria-hidden="true" />
                        <span className="text-xs text-dark fw-semibold">{formattedDate}</span>
                        {examBadgeContent && (
                            <span className={`badge badge-soft-${examBadgeContent.variant} text-2xs rounded-pill px-2 py-0.5 fw-medium`}>
                                <i className={`bi ${examBadgeContent.icon} me-1`} aria-hidden="true" />
                                {examBadgeContent.text}
                            </span>
                        )}
                    </div>
                ) : (
                    <Link
                        to={coursePath(courseId, COURSE_TAB.OVERVIEW)}
                        className="btn btn-sm btn-white border border-light-subtle text-xs shadow-2xs d-inline-flex align-items-center gap-1.5"
                        title="Set exam date in Overview"
                    >
                        <i className="bi bi-calendar-plus text-muted" aria-hidden="true" />
                        <span>Set Exam Date</span>
                    </Link>
                )}

                <Button
                    variant="white"
                    size="sm"
                    className="border border-light-subtle text-xs shadow-2xs text-nowrap d-inline-flex align-items-center gap-1.5 px-3 py-1.5"
                    onClick={onRefresh}
                    disabled={isFetching}
                    title="Refresh topic stats"
                >
                    <i
                        className={`bi bi-arrow-clockwise text-primary ${isFetching ? 'spin' : ''}`}
                        aria-hidden="true"
                    />
                    <span>{isFetching ? 'Refreshing...' : 'Refresh'}</span>
                </Button>
            </div>
        </div>
    );
}
