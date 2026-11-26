import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { getDaysUntil, formatExamDate } from '@/utils/examDate';

/**
 * StudyPlanEmptyState - Modern, informative empty state for Study Plan.
 * Provides clear value propositions, preconditions checklist, and generation CTA.
 */
export default function StudyPlanEmptyState({
    courseId,
    examDate,
    topicCount = 0,
    hasTopics = true,
    onGenerate,
    onEditCourse,
    isGenerating = false,
}) {
    const daysUntil = getDaysUntil(examDate);
    const hasExamDate = Boolean(examDate && daysUntil !== null);
    const isExamInFuture = hasExamDate && daysUntil >= 0;
    const canGenerate = isExamInFuture && hasTopics;

    const formattedExamDate = formatExamDate(examDate);

    return (
        <div className="card border border-light-subtle shadow-2xs rounded-4 p-4 p-md-5 bg-white text-center mb-4 study-plan-empty-card">
            {/* Top icon and title */}
            <div
                className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{ width: 64, height: 64 }}
            >
                <i className="bi bi-calendar-check fs-2 text-primary" aria-hidden="true" />
            </div>

            <h2 className="h5 fw-bold text-dark mb-1.5 letter-spacing-tight">
                No Active Study Plan Yet
            </h2>
            <p className="text-secondary text-xs mb-4 mx-auto" style={{ maxWidth: 520, lineHeight: 1.6 }}>
                Generate an AI-driven, goal-based preparation schedule. CourseMind analyzes your exam date,
                past-paper topic frequency, and practice accuracy to map a day-by-day revision roadmap.
            </p>

            {/* 3 Value Proposition Cards */}
            <div className="row g-3 mb-4 text-start justify-content-center">
                <div className="col-12 col-md-4">
                    <div className="p-3.5 rounded-3 bg-light border border-light-subtle h-100">
                        <div className="d-flex align-items-center gap-2 mb-1.5">
                            <span className="badge badge-soft-primary rounded-circle p-1.5">
                                <i className="bi bi-sort-numeric-down text-primary" aria-hidden="true" />
                            </span>
                            <span className="fw-bold text-dark text-xs">Priority Sequencing</span>
                        </div>
                        <p className="text-secondary text-2xs mb-0">
                            High-exam-frequency and low-accuracy topics are scheduled first so you master your weakest areas early.
                        </p>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="p-3.5 rounded-3 bg-light border border-light-subtle h-100">
                        <div className="d-flex align-items-center gap-2 mb-1.5">
                            <span className="badge badge-soft-info rounded-circle p-1.5">
                                <i className="bi bi-calendar-range text-info" aria-hidden="true" />
                            </span>
                            <span className="fw-bold text-dark text-xs">Daily Milestones</span>
                        </div>
                        <p className="text-secondary text-2xs mb-0">
                            Topics are distributed evenly across days leading up to your exam, ensuring steady and manageable pacing.
                        </p>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="p-3.5 rounded-3 bg-light border border-light-subtle h-100">
                        <div className="d-flex align-items-center gap-2 mb-1.5">
                            <span className="badge badge-soft-success rounded-circle p-1.5">
                                <i className="bi bi-check2-circle text-success" aria-hidden="true" />
                            </span>
                            <span className="fw-bold text-dark text-xs">Interactive Progress</span>
                        </div>
                        <p className="text-secondary text-2xs mb-0">
                            Check off completed topics, launch targeted practice tests directly, and track your overall exam readiness.
                        </p>
                    </div>
                </div>
            </div>

            {/* Preconditions Checklist Box */}
            <div className="p-3.5 rounded-3 bg-light border border-light-subtle mx-auto mb-4 text-start" style={{ maxWidth: 540 }}>
                <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-2.5">
                    Plan Preconditions
                </span>

                <div className="d-flex flex-column gap-2">
                    {/* Exam date check */}
                    <div className="d-flex align-items-center justify-content-between text-xs">
                        <div className="d-flex align-items-center gap-2">
                            <i
                                className={`bi ${
                                    isExamInFuture
                                        ? 'bi-check-circle-fill text-success'
                                        : 'bi-exclamation-circle-fill text-warning'
                                }`}
                                aria-hidden="true"
                            />
                            <span className="text-dark">Course Exam Date</span>
                        </div>
                        {isExamInFuture ? (
                            <span className="badge badge-soft-success rounded-pill text-2xs">
                                {formattedExamDate}
                            </span>
                        ) : onEditCourse ? (
                            <button
                                type="button"
                                onClick={onEditCourse}
                                className="btn btn-link p-0 text-primary text-2xs fw-bold text-decoration-none"
                            >
                                {hasExamDate ? 'Update Exam Date in Course Settings →' : 'Set Exam Date in Course Settings →'}
                            </button>
                        ) : (
                            <Link
                                to={coursePath(courseId, COURSE_TAB.OVERVIEW)}
                                className="text-primary text-2xs fw-bold"
                            >
                                {hasExamDate ? 'Update passed date →' : 'Set exam date →'}
                            </Link>
                        )}
                    </div>

                    {/* Syllabus topics check */}
                    <div className="d-flex align-items-center justify-content-between text-xs">
                        <div className="d-flex align-items-center gap-2">
                            <i
                                className={`bi ${
                                    hasTopics
                                        ? 'bi-check-circle-fill text-success'
                                        : 'bi-exclamation-circle-fill text-warning'
                                }`}
                                aria-hidden="true"
                            />
                            <span className="text-dark">Syllabus Topics</span>
                        </div>
                        {hasTopics ? (
                            <span className="badge badge-soft-success rounded-pill text-2xs">
                                {topicCount > 0 ? `${topicCount} topics ready` : 'Topics ready'}
                            </span>
                        ) : (
                            <Link
                                to={coursePath(courseId, COURSE_TAB.SYLLABUS)}
                                className="text-primary text-2xs fw-bold"
                            >
                                Add topics in Syllabus →
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* CTA Generate Button */}
            <div>
                <Button
                    variant="gradient"
                    size="md"
                    className="text-xs px-4 py-2.5 shadow-sm d-inline-flex align-items-center gap-2 fw-semibold"
                    onClick={onGenerate}
                    disabled={!canGenerate || isGenerating}
                    isLoading={isGenerating}
                >
                    <i className="bi bi-magic" aria-hidden="true" />
                    <span>{isGenerating ? 'Generating Goal-Based Study Plan...' : 'Generate AI Study Plan'}</span>
                </Button>
            </div>
        </div>
    );
}
