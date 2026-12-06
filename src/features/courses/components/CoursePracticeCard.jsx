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
        <section className="course-dash-card course-practice-card">
            <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
                <div className="min-w-0">
                    <h2 className="course-practice-card__title">Practice Performance</h2>
                    <p className="course-practice-card__subtitle">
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
                <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 course-practice-card__summary">
                    <div>
                        <p className="course-practice-card__empty-title">No practice attempts yet</p>
                        <p className="course-practice-card__empty-sub">
                            Start an objective drill to measure your topic accuracy.
                        </p>
                    </div>
                    <Link
                        to={coursePath(courseId, COURSE_TAB.PRACTICE)}
                        className="btn btn-sm btn-primary flex-shrink-0 course-dash-btn course-practice-card__btn"
                    >
                        <i className="bi bi-lightning-charge" aria-hidden="true" />
                        <span>Start Drill</span>
                    </Link>
                </div>
            ) : (
                <>
                    <div className="course-practice-card__summary">
                        <div className="course-practice-card__accuracy">
                            {accuracyText} Accuracy
                        </div>
                        {incorrectCount > 0 ? (
                            <div className="course-practice-card__status is-review">
                                <i className="bi bi-exclamation-circle-fill flex-shrink-0" aria-hidden="true" />
                                <span>
                                    {incorrectCount} {incorrectCount === 1 ? 'Incorrect Answer' : 'Incorrect Answers'} to Review
                                </span>
                            </div>
                        ) : (
                            <div className="course-practice-card__status is-clean">
                                <i className="bi bi-check-circle-fill flex-shrink-0" aria-hidden="true" />
                                <span>All logged questions answered correctly</span>
                            </div>
                        )}
                    </div>

                    <div className="course-practice-card__actions">
                        <Link
                            to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?view=mistakes`}
                            className="btn btn-sm btn-white course-dash-btn course-practice-card__btn"
                        >
                            <span>Review Mistakes</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                        <Link
                            to={coursePath(courseId, COURSE_TAB.PRACTICE)}
                            className="btn btn-sm btn-primary course-dash-btn course-practice-card__btn"
                        >
                            <i className="bi bi-lightning-charge" aria-hidden="true" />
                            <span>Start Drill</span>
                        </Link>
                    </div>
                </>
            )}
        </section>
    );
}

export default CoursePracticeCard;
