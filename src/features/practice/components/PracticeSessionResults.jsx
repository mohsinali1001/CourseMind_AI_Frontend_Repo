import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import ErrorState from '@/components/shared/ErrorState';
import BranchCoveragePanel from './BranchCoveragePanel';
import SessionReportPanel from './SessionReportPanel';
import { useSessionReport } from '../hooks/useSessionReport';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import {
    DIFFICULTY_BADGES,
    DIFFICULTY_LABELS,
    QUESTION_TYPES,
    QUESTION_TYPE_BADGES,
    QUESTION_TYPE_SHORT_LABELS,
} from '../constants';

/**
 * PracticeSessionResults - Score breakdown, performance metrics, and detailed review.
 * Reports graded accuracy separately from the count of answers pending self-review,
 * and presents format badges for all question types.
 */
export default function PracticeSessionResults({
    courseId,
    session,
    attempts = {},
    onRestart,
    onExit,
    onPractiseTopic,
}) {
    const questions = session?.questions || [];
    const totalQuestions = questions.length;
    const isPastPaperSession = session?.practice_type === 'past_paper';
    const isBranchSession =
        session?.algorithm === 'Depth-First Search' ||
        (Array.isArray(session?.topic_coverage) && session.topic_coverage.length > 0);
    const isMcqSession =
        !isPastPaperSession &&
        questions.length > 0 &&
        questions.every((q) => !q.question_type || q.question_type === QUESTION_TYPES.MCQ);

    const {
        data: reportData,
        isLoading: isReportLoading,
        isError: isReportError,
        error: reportError,
        refetch: refetchReport,
    } = useSessionReport(courseId, session?.session_id, {
        enabled: isMcqSession,
    });

    const {
        correctCount,
        gradedCount,
        pendingReviewCount,
        totalAnswered,
        totalTimeSeconds,
        avgTimeSeconds,
        accuracyPercent,
    } = useMemo(() => {
        const attemptList = Object.values(attempts);
        const answered = attemptList.length;

        const graded = attemptList.filter(
            (a) => a.is_correct !== null && a.is_correct !== undefined
        );
        const correct = graded.filter((a) => a.is_correct).length;
        const pending = attemptList.filter(
            (a) => a.grading_status === 'pending_review' || a.is_correct == null
        ).length;

        const totalTime = attemptList.reduce(
            (sum, a) => sum + (a.timeSpentSeconds || 0),
            0
        );
        const avgTime = answered > 0 ? Math.round(totalTime / answered) : 0;
        const accuracy = graded.length > 0 ? Math.round((correct / graded.length) * 100) : null;

        return {
            correctCount: correct,
            gradedCount: graded.length,
            pendingReviewCount: pending,
            totalAnswered: answered,
            totalTimeSeconds: totalTime,
            avgTimeSeconds: avgTime,
            accuracyPercent: accuracy,
        };
    }, [attempts]);

    const formatDuration = (seconds) => {
        if (!seconds || seconds <= 0) return '0s';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        if (mins === 0) return `${secs}s`;
        return `${mins}m ${secs}s`;
    };

    let performanceBadge = 'badge-soft-success';
    let performanceTitle = 'Practice Session Completed! 🌟';
    let performanceSubtitle =
        'Your attempts have been recorded. Review your performance breakdown and compare written answers against academic benchmarks below.';

    if (accuracyPercent !== null) {
        if (accuracyPercent < 50) {
            performanceBadge = 'badge-soft-danger';
            performanceTitle = 'More Practice Recommended 📚';
            performanceSubtitle =
                'Some tested concepts need revision. Check the verified explanations below and review your course notes.';
        } else if (accuracyPercent < 75) {
            performanceBadge = 'badge-soft-warning';
            performanceTitle = 'Good Effort! ⚡';
            performanceSubtitle =
                'Solid foundation, but a few questions tripped you up. Review the explanations to strengthen weak points.';
        }
    }

    if (isPastPaperSession) {
        return (
            <div className="practice-results mx-auto" style={{ maxWidth: 960 }}>
                <div className="card border border-light-subtle rounded-4 p-4 p-md-5 bg-white text-center mb-4 shadow-sm practice-results-card position-relative overflow-hidden">
                    <div
                        className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                        style={{ width: 68, height: 68 }}
                    >
                        <i className="bi bi-journal-check fs-2 text-primary" aria-hidden="true" />
                    </div>

                    <div className="d-flex justify-content-center mb-2">
                        <span className="badge badge-soft-warning rounded-pill text-xs fw-bold px-3 py-1 border border-warning-subtle">
                            Saved • Needs Review (Not Auto-Graded)
                        </span>
                    </div>

                    <h2 className="h4 fw-bold text-dark mb-1">Past-Paper Session Completed</h2>
                    <p className="text-secondary text-xs mb-4 mx-auto" style={{ maxWidth: 540 }}>
                        All {totalAnswered} of {totalQuestions} written past-paper responses have been saved. Answers are not automatically marked.
                    </p>

                    <div className="row g-2.5 justify-content-center mb-4">
                        <div className="col-6 col-md-4">
                            <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                                <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                    Answers Saved
                                </span>
                                <span className="fs-4 fw-bold text-dark">
                                    {totalAnswered} / {totalQuestions}
                                </span>
                            </div>
                        </div>
                        <div className="col-6 col-md-4">
                            <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                                <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                    Total Time
                                </span>
                                <span className="fs-4 fw-bold text-dark">
                                    {formatDuration(totalTimeSeconds)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="d-flex flex-wrap align-items-center justify-content-center gap-2.5">
                        <Button
                            variant="white"
                            size="sm"
                            className="text-xs px-3.5 py-2 border shadow-2xs d-inline-flex align-items-center gap-1.5"
                            onClick={onExit}
                        >
                            <i className="bi bi-arrow-left text-primary" aria-hidden="true" />
                            <span>Return to Past-Paper Practice</span>
                        </Button>
                        <Link
                            to={coursePath(courseId, COURSE_TAB.PAST_PAPERS)}
                            className="btn btn-primary btn-sm text-xs px-4 py-2 shadow-2xs d-inline-flex align-items-center gap-1.5 text-decoration-none"
                        >
                            <span>View Past Papers Tab</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>
                </div>

                <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white mb-4">
                    <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom border-light-subtle">
                        <h3 className="fs-6 fw-bold text-dark mb-0">Saved Written Responses</h3>
                        <span className="text-xs text-secondary">{totalQuestions} questions</span>
                    </div>
                    <div className="d-flex flex-column gap-3.5">
                        {questions.map((q, idx) => {
                            const attempt = attempts[q.id];
                            return (
                                <div key={q.id || idx} className="card rounded-3 p-3.5 border border-light-subtle bg-white">
                                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                                        <div className="d-flex align-items-center gap-2 flex-wrap">
                                            <span className="badge bg-light text-dark border border-light-subtle fw-bold text-2xs px-2.5 py-1 rounded-pill">
                                                Q{idx + 1}
                                            </span>
                                            {q.paper_year && (
                                                <span className="badge badge-soft-primary rounded-pill text-2xs fw-semibold px-2 py-0.5">
                                                    {q.paper_year}
                                                </span>
                                            )}
                                            {q.marks != null && (
                                                <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5">
                                                    {q.marks} Marks
                                                </span>
                                            )}
                                        </div>
                                        <span className="badge badge-soft-warning rounded-pill text-2xs fw-semibold px-2.5 py-1 border border-warning-subtle">
                                            Saved • Needs Review
                                        </span>
                                    </div>
                                    <h4 className="fs-6 fw-bold text-dark mb-3 text-break lh-base">
                                        {q.question_text}
                                    </h4>
                                    {attempt?.writtenText && (
                                        <div className="p-3 rounded-2 bg-light border border-light-subtle text-xs">
                                            <span className="fw-bold text-dark d-block mb-1">Your Saved Response:</span>
                                            <p className="text-secondary mb-0 text-break font-monospace" style={{ whiteSpace: 'pre-wrap' }}>
                                                {attempt.writtenText}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="practice-results mx-auto" style={{ maxWidth: 960 }}>
            {isBranchSession && (
                <BranchCoveragePanel
                    algorithm={session.algorithm}
                    rootTopicTitle={session.root_topic?.title}
                    topicCoverage={session.topic_coverage}
                />
            )}
            {/* 1. Header Performance Card */}
            <div className="card border border-light-subtle rounded-4 p-4 p-md-5 bg-white text-center mb-4 shadow-sm practice-results-card position-relative overflow-hidden">
                <div
                    className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: 72, height: 72 }}
                >
                    <i className="bi bi-trophy-fill fs-2 text-primary" aria-hidden="true" />
                </div>

                <div className="d-flex align-items-center justify-content-center gap-2 mb-2 flex-wrap">
                    {!isMcqSession && (
                        <span className="badge badge-soft-neutral rounded-pill text-xs fw-bold px-3 py-1">
                            Session Summary (Local)
                        </span>
                    )}

                    {accuracyPercent !== null && (
                        <span className={`badge ${performanceBadge} rounded-pill text-xs fw-bold px-3 py-1 shadow-2xs`}>
                            {accuracyPercent}% Graded Accuracy
                        </span>
                    )}

                    {pendingReviewCount > 0 && (
                        <span className="badge badge-soft-warning rounded-pill text-xs fw-bold px-3 py-1 shadow-2xs border border-warning-subtle">
                            {pendingReviewCount} Written {pendingReviewCount === 1 ? 'Answer' : 'Answers'} Awaiting Self-Review
                        </span>
                    )}
                </div>

                <h2 className="h4 fw-bold text-dark mb-1">{performanceTitle}</h2>
                <p className="text-secondary text-xs mb-4 mx-auto" style={{ maxWidth: 540 }}>
                    {performanceSubtitle}
                </p>

                {/* Stat Tiles */}
                <div className="row g-2.5">
                    <div className="col-6 col-md-3">
                        <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                            <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                Graded Score
                            </span>
                            <span className="fs-4 fw-bold text-dark">
                                {correctCount} / {gradedCount}
                            </span>
                        </div>
                    </div>

                    <div className="col-6 col-md-3">
                        <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                            <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                Pending Review
                            </span>
                            <span className="fs-4 fw-bold text-dark">
                                {pendingReviewCount}
                            </span>
                        </div>
                    </div>

                    <div className="col-6 col-md-3">
                        <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                            <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                Total Answered
                            </span>
                            <span className="fs-4 fw-bold text-dark">
                                {totalAnswered} / {totalQuestions}
                            </span>
                        </div>
                    </div>

                    <div className="col-6 col-md-3">
                        <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                            <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                Total Time
                            </span>
                            <span className="fs-4 fw-bold text-dark">
                                {formatDuration(totalTimeSeconds)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Primary Actions */}
                <div className="d-flex align-items-center justify-content-center gap-2.5 mt-4 pt-2">
                    <Button
                        variant="white"
                        size="sm"
                        className="text-xs px-3.5 py-2 border shadow-2xs d-inline-flex align-items-center gap-1.5"
                        onClick={onExit}
                    >
                        <i className="bi bi-grid-fill text-primary" aria-hidden="true" />
                        <span>Return to Question Bank</span>
                    </Button>

                    <Button
                        variant="primary"
                        size="sm"
                        className="text-xs px-4 py-2 shadow-2xs d-inline-flex align-items-center gap-1.5"
                        onClick={onRestart}
                    >
                        <i className="bi bi-arrow-repeat" aria-hidden="true" />
                        <span>Retake Session</span>
                    </Button>
                </div>
            </div>

            {/* Stage F11: Authoritative MCQ Session Report (MCQ & Branch MCQ only) */}
            {isMcqSession && (
                <div className="mb-4">
                    {isReportLoading ? (
                        <div className="session-report-stack placeholder-glow" aria-busy="true" aria-label="Loading session report">
                            <div className="session-report-kpis">
                                {[0, 1, 2, 3].map((i) => (
                                    <div key={i} className="session-report-kpi">
                                        <span className="placeholder col-6 mb-2 rounded" style={{ height: 12 }} />
                                        <span className="placeholder col-4 mb-2 rounded" style={{ height: 28 }} />
                                        <span className="placeholder col-7 rounded" style={{ height: 12 }} />
                                    </div>
                                ))}
                            </div>
                            <div className="session-report-card">
                                <span className="placeholder col-4 mb-3 rounded" style={{ height: 18 }} />
                                <span className="placeholder col-12 mb-2 rounded" style={{ height: 14 }} />
                                <span className="placeholder col-10 rounded" style={{ height: 14 }} />
                            </div>
                        </div>
                    ) : isReportError ? (
                        <ErrorState
                            title="Could not load session report"
                            message={reportError?.message || 'Showing your local session summary below.'}
                            onRetry={refetchReport}
                            retryLabel="Retry Report"
                        />
                    ) : reportData ? (
                        <SessionReportPanel
                            courseId={courseId}
                            report={reportData}
                            questions={questions}
                            attempts={attempts}
                            onPractiseTopic={onPractiseTopic}
                        />
                    ) : null}
                </div>
            )}

            {/* 2. Detailed Question-by-Question Review */}
            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white mb-4">
                <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom border-light-subtle">
                    <h3 className="fs-6 fw-bold text-dark mb-0">Question-by-Question Review</h3>
                    <span className="text-xs text-secondary">{totalQuestions} questions reviewed</span>
                </div>

                <div className="d-flex flex-column gap-3.5">
                    {questions.map((q, idx) => {
                        const attempt = attempts[q.id];
                        const questionType = q.question_type || QUESTION_TYPES.MCQ;
                        const isWritten =
                            questionType === QUESTION_TYPES.SHORT_ANSWER ||
                            questionType === QUESTION_TYPES.LONG_ANSWER;

                        const formatLabel = QUESTION_TYPE_SHORT_LABELS[questionType] || 'MCQ';
                        const formatBadge = QUESTION_TYPE_BADGES[questionType] || 'badge-soft-primary';
                        const diffBadge = DIFFICULTY_BADGES[q.difficulty] || 'badge-soft-secondary';
                        const diffLabel = DIFFICULTY_LABELS[q.difficulty] || q.difficulty;

                        const isPending =
                            attempt?.grading_status === 'pending_review' || attempt?.is_correct == null;
                        const isCorrect = attempt?.is_correct === true;

                        return (
                            <div
                                key={q.id || idx}
                                className={`card rounded-3 p-3.5 border transition-all ${isPending
                                    ? 'border-warning-subtle bg-white'
                                    : isCorrect
                                        ? 'border-success-subtle bg-white'
                                        : 'border-danger-subtle bg-white'
                                    }`}
                            >
                                {/* Item Header */}
                                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2.5">
                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                        <span className="badge bg-light text-dark border border-light-subtle fw-bold text-2xs px-2.5 py-1 rounded-pill">
                                            Q{idx + 1}
                                        </span>

                                        <span className={`badge ${formatBadge} rounded-pill text-2xs fw-semibold px-2 py-0.5`}>
                                            {formatLabel}
                                        </span>

                                        <span className={`badge ${diffBadge} rounded-pill text-2xs fw-semibold px-2 py-0.5`}>
                                            {diffLabel}
                                        </span>

                                        {q.max_marks != null && (
                                            <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5">
                                                Max {q.max_marks} Marks
                                            </span>
                                        )}
                                    </div>

                                    {/* Evaluation Status Badge */}
                                    <div>
                                        {isPending ? (
                                            <span className="badge badge-soft-warning rounded-pill text-2xs fw-semibold px-2.5 py-1 d-inline-flex align-items-center gap-1 border border-warning-subtle">
                                                <i className="bi bi-clock-history text-warning-emphasis" aria-hidden="true" />
                                                <span>Awaiting Self-Review</span>
                                            </span>
                                        ) : isCorrect ? (
                                            <span className="badge badge-soft-success rounded-pill text-2xs fw-semibold px-2.5 py-1 d-inline-flex align-items-center gap-1 border border-success-subtle">
                                                <i className="bi bi-check-circle-fill text-success" aria-hidden="true" />
                                                <span>Correct</span>
                                            </span>
                                        ) : (
                                            <span className="badge badge-soft-danger rounded-pill text-2xs fw-semibold px-2.5 py-1 d-inline-flex align-items-center gap-1 border border-danger-subtle">
                                                <i className="bi bi-x-circle-fill text-danger" aria-hidden="true" />
                                                <span>Incorrect</span>
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Question Prompt */}
                                <h4 className="fs-6 fw-bold text-dark mb-3 text-break lh-base">
                                    {q.question_text}
                                </h4>

                                {/* Response Details */}
                                {isWritten ? (
                                    <div className="d-flex flex-column gap-2 text-xs">
                                        {attempt?.writtenText && (
                                            <div className="p-2.5 rounded-2 bg-light border border-light-subtle">
                                                <span className="fw-bold text-dark d-block mb-1">Your Written Answer:</span>
                                                <p className="text-secondary mb-0 text-break font-monospace" style={{ fontSize: '0.8125rem' }}>
                                                    {attempt.writtenText}
                                                </p>
                                            </div>
                                        )}

                                        {(attempt?.expected_answer || q.expected_answer) && (
                                            <div className="p-2.5 rounded-2 bg-primary bg-opacity-10 border border-primary border-opacity-20">
                                                <span className="fw-bold text-primary d-block mb-1">Model Answer / Key Points:</span>
                                                <p className="text-dark mb-0 text-break">
                                                    {attempt?.expected_answer || q.expected_answer}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="d-flex flex-column gap-2 text-xs">
                                        {attempt?.explanation && (
                                            <div className="p-2.5 rounded-2 bg-light border border-light-subtle">
                                                <span className="fw-bold text-dark d-block mb-1">Explanation:</span>
                                                <p className="text-secondary mb-0 text-break">
                                                    {attempt.explanation}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 3. Deep-Linking Footer Card */}
            <div className="p-4 rounded-4 bg-light border border-light-subtle d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 text-xs text-secondary">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-info-circle-fill text-primary fs-5 flex-shrink-0" aria-hidden="true" />
                    <span>
                        Target your weakest areas with AI Study Insights and customized drill generation.
                    </span>
                </div>
                <Link
                    to={coursePath(courseId, COURSE_TAB.INSIGHTS)}
                    className="btn btn-sm btn-white border shadow-2xs text-xs px-3 py-1.5 rounded-3 d-inline-flex align-items-center gap-1.5 flex-shrink-0 text-primary text-decoration-none fw-semibold"
                >
                    <span>View Topic Insights</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
            </div>
        </div>
    );
}
