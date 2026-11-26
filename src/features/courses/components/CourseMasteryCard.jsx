import { Link } from 'react-router-dom';
import ErrorState from '@/components/shared/ErrorState';
import EmptyState from '@/components/shared/EmptyState';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { getAiErrorMessage } from '@/utils/aiErrors';

/**
 * CourseMasteryCard - Displays syllabus topic mastery distribution across
 * Strong (>=80%), Developing (50-79%), Weak (<50%), and Not Yet Assessed (0 attempts).
 */
export function CourseMasteryCard({
    courseId,
    mastery,
    isLoading = false,
    isFetching = false,
    isError = false,
    error = null,
    onRetry,
}) {
    const total = mastery?.total_topics ?? 0;
    const strong = mastery?.strong ?? 0;
    const developing = mastery?.developing ?? 0;
    const weak = mastery?.weak ?? 0;
    const pending = mastery?.not_assessed_topics ?? 0;

    const pct = (count) => (total > 0 ? `${((count / total) * 100).toFixed(2)}%` : '0%');

    return (
        <section className="course-dash-card h-100 d-flex flex-column justify-content-between">
            <div>
                <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                    <div className="min-w-0">
                        <h2 className="h6 fw-bold text-dark mb-1">Mastery Breakdown</h2>
                        <p className="text-secondary text-xs mb-0">
                            Categorization of syllabus topics by assessment threshold
                        </p>
                    </div>
                    {onRetry && (
                        <button
                            type="button"
                            onClick={onRetry}
                            disabled={isFetching}
                            className="btn btn-sm course-dash-icon-btn d-inline-flex align-items-center gap-1.5 flex-shrink-0"
                            title="Refresh mastery breakdown"
                        >
                            <i
                                className={`bi bi-arrow-repeat ${isFetching ? 'spin' : ''}`}
                                aria-hidden="true"
                            />
                            <span>Refresh</span>
                        </button>
                    )}
                </div>

                {isLoading ? (
                    <div aria-busy="true" className="py-2">
                        <div className="cm-skeleton rounded-pill mb-3" style={{ width: '100%', height: 10 }} />
                        <div className="course-mastery-tiles">
                            {[1, 2, 3, 4].map((idx) => (
                                <div key={idx} className="course-mastery-tile">
                                    <div className="cm-skeleton rounded-2 mb-2" style={{ width: '60%', height: 12 }} />
                                    <div className="cm-skeleton rounded-2" style={{ width: '45%', height: 18 }} />
                                </div>
                            ))}
                        </div>
                    </div>
                ) : isError ? (
                    <ErrorState
                        title="Could not load mastery breakdown"
                        message={getAiErrorMessage(error)}
                        onRetry={onRetry}
                    />
                ) : total === 0 ? (
                    <EmptyState
                        icon="bi-diagram-3"
                        title="No syllabus topics yet"
                        message="Add syllabus topics to track mastery across your curriculum."
                        action={
                            <Link
                                to={coursePath(courseId, COURSE_TAB.SYLLABUS)}
                                className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1.5 course-dash-btn"
                            >
                                <span>Add Syllabus Topics</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Link>
                        }
                    />
                ) : (
                    <>
                        {/* Stacked Segmented Bar */}
                        <div
                            className="course-mastery-bar"
                            role="img"
                            aria-label={`Mastery distribution: ${strong} Strong, ${developing} Developing, ${weak} Weak, ${pending} Not Yet Assessed`}
                        >
                            {strong > 0 && (
                                <div
                                    className="course-mastery-bar__seg course-mastery-bar__seg--strong"
                                    style={{ width: pct(strong) }}
                                    title={`${strong} Strong (≥80%)`}
                                />
                            )}
                            {developing > 0 && (
                                <div
                                    className="course-mastery-bar__seg course-mastery-bar__seg--developing"
                                    style={{ width: pct(developing) }}
                                    title={`${developing} Developing (50%–79%)`}
                                />
                            )}
                            {weak > 0 && (
                                <div
                                    className="course-mastery-bar__seg course-mastery-bar__seg--weak"
                                    style={{ width: pct(weak) }}
                                    title={`${weak} Weak (<50%)`}
                                />
                            )}
                            {pending > 0 && (
                                <div
                                    className="course-mastery-bar__seg course-mastery-bar__seg--pending"
                                    style={{ width: pct(pending) }}
                                    title={`${pending} Not Yet Assessed`}
                                />
                            )}
                        </div>

                        {/* 4 Threshold Distribution Tiles */}
                        <div className="course-mastery-tiles">
                            <div className="course-mastery-tile">
                                <div className="d-flex align-items-center gap-1.5 mb-1">
                                    <span className="course-mastery-dot course-mastery-dot--strong" aria-hidden="true" />
                                    <span className="text-2xs fw-semibold text-secondary">Strong</span>
                                </div>
                                <div className="fw-bold text-sm text-dark">
                                    {strong} {strong === 1 ? 'Topic' : 'Topics'}
                                </div>
                                <div className="text-2xs text-muted">≥ 80%</div>
                            </div>

                            <div className="course-mastery-tile">
                                <div className="d-flex align-items-center gap-1.5 mb-1">
                                    <span className="course-mastery-dot course-mastery-dot--developing" aria-hidden="true" />
                                    <span className="text-2xs fw-semibold text-secondary">Developing</span>
                                </div>
                                <div className="fw-bold text-sm text-dark">
                                    {developing} {developing === 1 ? 'Topic' : 'Topics'}
                                </div>
                                <div className="text-2xs text-muted">50%–79%</div>
                            </div>

                            <div className="course-mastery-tile">
                                <div className="d-flex align-items-center gap-1.5 mb-1">
                                    <span className="course-mastery-dot course-mastery-dot--weak" aria-hidden="true" />
                                    <span className="text-2xs fw-semibold text-secondary">Weak</span>
                                </div>
                                <div className="fw-bold text-sm text-dark">
                                    {weak} {weak === 1 ? 'Topic' : 'Topics'}
                                </div>
                                <div className="text-2xs text-muted">&lt; 50%</div>
                            </div>

                            <div className="course-mastery-tile">
                                <div className="d-flex align-items-center gap-1.5 mb-1">
                                    <span className="course-mastery-dot course-mastery-dot--pending" aria-hidden="true" />
                                    <span className="text-2xs fw-semibold text-secondary">Pending</span>
                                </div>
                                <div className="fw-bold text-sm text-dark">
                                    {pending} {pending === 1 ? 'Topic' : 'Topics'}
                                </div>
                                <div className="text-2xs text-muted">Not Yet Assessed</div>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {!isLoading && !isError && total > 0 && (
                <div className="course-mastery-footnote">
                    <i className="bi bi-info-circle text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-2xs text-secondary">
                        Mastery levels update automatically after each practice drill attempt across your syllabus topics.
                    </span>
                </div>
            )}
        </section>
    );
}

export default CourseMasteryCard;
