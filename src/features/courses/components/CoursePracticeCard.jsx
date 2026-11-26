import { Link } from 'react-router-dom';
import ErrorState from '@/components/shared/ErrorState';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';

/**
 * CoursePracticeCard - Displays aggregate practice accuracy, questions logged,
 * incorrect count highlight, and quick links to Review Mistakes or Start Drill.
 */
export function CoursePracticeCard({
    courseId,
    practice,
    isLoading = false,
    isError = false,
    error = null,
    onRetry,
}) {
    const totalQuestions = practice?.total_questions ?? 0;
    const correctAnswers = practice?.correct_answers ?? 0;
    const incorrectCount = Math.max(0, totalQuestions - correctAnswers);
    const accuracyText = formatPercent(practice?.overall_accuracy, { fallback: '—' });

    return (
        <section className="course-dash-card">
            <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
                <div className="min-w-0">
                    <h2 className="h6 fw-bold text-dark mb-1">Practice Performance</h2>
                    <p className="text-secondary text-xs mb-0">
                        Aggregate objective drill results
                    </p>
                </div>
                <span className="badge rounded-pill course-dash-neutral-pill">
                    {totalQuestions} {totalQuestions === 1 ? 'Question' : 'Questions'} Logged
                </span>
            </div>

            {isLoading ? (
                <div aria-busy="true">
                    <div className="cm-skeleton rounded-2 mb-2" style={{ width: '45%', height: 22 }} />
                    <div className="cm-skeleton rounded-2" style={{ width: '65%', height: 14 }} />
                </div>
            ) : isError ? (
                <ErrorState
                    title="Could not load practice performance"
                    message={getAiErrorMessage(error)}
                    onRetry={onRetry}
                />
            ) : totalQuestions === 0 ? (
                <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 p-3 rounded-3 bg-light border border-light-subtle">
                    <div>
                        <p className="text-sm fw-semibold text-dark mb-0.5">No practice attempts yet</p>
                        <p className="text-2xs text-secondary mb-0">
                            Start an objective drill to measure your topic accuracy.
                        </p>
                    </div>
                    <Link
                        to={coursePath(courseId, COURSE_TAB.PRACTICE)}
                        className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1.5 flex-shrink-0 course-dash-btn"
                    >
                        <i className="bi bi-lightning-charge" aria-hidden="true" />
                        <span>Start Drill</span>
                    </Link>
                </div>
            ) : (
                <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3">
                    <div>
                        <div className="h5 fw-bold text-dark mb-1">
                            {accuracyText} Accuracy
                        </div>
                        {incorrectCount > 0 ? (
                            <div className="text-xs fw-medium course-practice-highlight d-inline-flex align-items-center gap-1.5">
                                <i className="bi bi-exclamation-circle" aria-hidden="true" />
                                <span>
                                    {incorrectCount} {incorrectCount === 1 ? 'Incorrect Answer' : 'Incorrect Answers'} to Review
                                </span>
                            </div>
                        ) : (
                            <div className="text-xs text-success fw-medium d-inline-flex align-items-center gap-1.5">
                                <i className="bi bi-check-circle" aria-hidden="true" />
                                <span>All logged questions answered correctly</span>
                            </div>
                        )}
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-2">
                        <Link
                            to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?view=mistakes`}
                            className="btn btn-sm btn-white border border-light-subtle text-dark d-inline-flex align-items-center gap-1.5 course-dash-btn"
                        >
                            <span>Review Mistakes</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                        <Link
                            to={coursePath(courseId, COURSE_TAB.PRACTICE)}
                            className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1.5 course-dash-btn"
                        >
                            <i className="bi bi-lightning-charge" aria-hidden="true" />
                            <span>Start Drill</span>
                        </Link>
                    </div>
                </div>
            )}
        </section>
    );
}

export default CoursePracticeCard;
