import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { DIFFICULTY_BADGES, DIFFICULTY_LABELS } from '../constants';

/**
 * PracticeSessionResults - Score breakdown, performance metrics, and detailed review.
 */
export default function PracticeSessionResults({
    courseId,
    session,
    attempts = {},
    onRestart,
    onExit,
}) {
    const questions = session?.questions || [];
    const totalQuestions = questions.length;

    const { correctCount, totalAnswered, totalTimeSeconds, avgTimeSeconds, accuracyPercent } =
        useMemo(() => {
            const attemptList = Object.values(attempts);
            const answered = attemptList.length;
            const correct = attemptList.filter((a) => a.is_correct).length;
            const totalTime = attemptList.reduce(
                (sum, a) => sum + (a.timeSpentSeconds || 0),
                0
            );
            const avgTime = answered > 0 ? Math.round(totalTime / answered) : 0;
            const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;

            return {
                correctCount: correct,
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
    let performanceTitle = 'Mastery Demonstrated! 🌟';
    let performanceSubtitle =
        'Excellent understanding of the tested concepts. Your accuracy and attempts have been recorded.';

    if (accuracyPercent < 50) {
        performanceBadge = 'badge-soft-danger';
        performanceTitle = 'More Practice Recommended 📚';
        performanceSubtitle =
            'Some key concepts need revision. Check the verified explanations below and review your course notes.';
    } else if (accuracyPercent < 75) {
        performanceBadge = 'badge-soft-warning';
        performanceTitle = 'Good Effort! ⚡';
        performanceSubtitle =
            'Solid foundation, but a few questions tripped you up. Review the explanations to strengthen weak points.';
    }

    return (
        <div className="practice-results mx-auto" style={{ maxWidth: 900 }}>
            {/* 1. Celebration Performance Card */}
            <div className="card border border-light-subtle rounded-4 p-4 p-md-5 bg-white text-center mb-4 shadow-sm practice-results-card position-relative overflow-hidden">
                <div
                    className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: 72, height: 72 }}
                >
                    <i className="bi bi-trophy-fill fs-2 text-primary" aria-hidden="true" />
                </div>

                <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
                    <span className={`badge ${performanceBadge} rounded-pill text-xs fw-bold px-3 py-1 shadow-2xs`}>
                        {accuracyPercent}% Accuracy
                    </span>
                </div>

                <h2 className="h4 fw-bold text-dark mb-1">{performanceTitle}</h2>
                <p className="text-secondary text-xs mb-4 mx-auto" style={{ maxWidth: 540 }}>
                    {performanceSubtitle}
                </p>

                {/* 4 Summary Stat Tiles */}
                <div className="row g-2.5">
                    <div className="col-6 col-md-3">
                        <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                            <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                Score
                            </span>
                            <span className="fs-4 fw-bold text-dark">
                                {correctCount} / {totalQuestions}
                            </span>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                            <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                Accuracy
                            </span>
                            <span className="fs-4 fw-bold text-dark">{accuracyPercent}%</span>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                            <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                Total Time
                            </span>
                            <span className="fs-4 fw-bold text-dark font-monospace">
                                {formatDuration(totalTimeSeconds)}
                            </span>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="p-3 rounded-3 bg-light border border-light-subtle text-center">
                            <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                                Avg. Pace
                            </span>
                            <span className="fs-4 fw-bold text-dark font-monospace">
                                {avgTimeSeconds}s
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Stage 5 Topic Insights Sync Notice */}
            <div className="alert alert-info py-3 px-3.5 rounded-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3 bg-primary bg-opacity-10 border-primary border-opacity-25 shadow-2xs">
                <div className="d-flex align-items-start gap-2.5">
                    <i className="bi bi-graph-up-arrow text-primary fs-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                        <strong className="text-dark text-xs d-block mb-0.5">
                            Stage 5 Topic Insights Updated Automatically
                        </strong>
                        <p className="text-secondary text-2xs mb-0">
                            Your practice attempts and accuracy have been recorded in the database.
                            Check your syllabus analytics to track mastery changes and exam countdowns.
                        </p>
                    </div>
                </div>
                <Link
                    to={coursePath(courseId, COURSE_TAB.INSIGHTS)}
                    className="btn btn-sm btn-white border border-primary border-opacity-25 text-primary text-xs px-3 py-1.5 shadow-2xs text-nowrap d-inline-flex align-items-center gap-1.5"
                >
                    <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
                    <span>View Topic Insights</span>
                </Link>
            </div>

            {/* 3. Detailed Question Breakdown */}
            <div className="card border border-light-subtle shadow-sm rounded-4 p-4 bg-white mb-4">
                <div className="d-flex align-items-center justify-content-between mb-3.5 pb-2.5 border-bottom border-light-subtle">
                    <h3 className="h6 fw-bold text-dark mb-0">
                        Detailed Question Review ({totalAnswered} of {totalQuestions})
                    </h3>
                    <span className="text-secondary text-2xs">
                        Review correct answers and verified explanations
                    </span>
                </div>

                <div className="d-flex flex-column gap-3.5">
                    {questions.map((question, qIdx) => {
                        const attempt = attempts[question.id];
                        const isCorrect = attempt?.is_correct;
                        const difficultyBadgeClass =
                            DIFFICULTY_BADGES[question.difficulty] || 'badge-soft-secondary';
                        const difficultyLabel =
                            DIFFICULTY_LABELS[question.difficulty] || question.difficulty;

                        return (
                            <div
                                key={question.id || qIdx}
                                className={`p-3.5 rounded-3 border transition-all ${
                                    isCorrect
                                        ? 'border-success border-opacity-25 bg-success bg-opacity-10'
                                        : 'border-danger border-opacity-25 bg-danger bg-opacity-10'
                                }`}
                            >
                                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                                    <div className="d-flex align-items-center gap-2">
                                        <span className="badge bg-white border text-dark fw-bold text-2xs px-2 py-0.5 rounded-pill">
                                            Q{qIdx + 1}
                                        </span>
                                        <span className={`badge ${difficultyBadgeClass} rounded-pill text-2xs px-2.5 py-0.5`}>
                                            {difficultyLabel}
                                        </span>
                                        {attempt?.timeSpentSeconds && (
                                            <span className="text-secondary text-2xs font-monospace">
                                                <i className="bi bi-stopwatch me-1" aria-hidden="true" />
                                                {attempt.timeSpentSeconds}s
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        {isCorrect ? (
                                            <span className="badge badge-soft-success rounded-pill text-2xs fw-bold px-2.5 py-1 d-inline-flex align-items-center gap-1">
                                                <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                                <span>Correct (+1)</span>
                                            </span>
                                        ) : (
                                            <span className="badge badge-soft-danger rounded-pill text-2xs fw-bold px-2.5 py-1 d-inline-flex align-items-center gap-1">
                                                <i className="bi bi-x-circle-fill" aria-hidden="true" />
                                                <span>Incorrect</span>
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <p className="text-dark fw-semibold text-xs mb-2.5 text-break">
                                    {question.question_text}
                                </p>

                                {/* Options Review Grid */}
                                <div className="row g-2 mb-2.5">
                                    {question.options?.map((opt, optIdx) => {
                                        const letter = String.fromCharCode(65 + optIdx);
                                        const isThisCorrect =
                                            attempt?.correct_option?.id === opt.id;
                                        const isThisSelected =
                                            attempt?.chosenOptionId === opt.id;

                                        let optStyle = 'bg-white border-light-subtle text-secondary';
                                        if (isThisCorrect) {
                                            optStyle = 'bg-success bg-opacity-25 border-success text-success-emphasis fw-semibold';
                                        } else if (isThisSelected && !isCorrect) {
                                            optStyle = 'bg-danger bg-opacity-25 border-danger text-danger-emphasis fw-semibold';
                                        }

                                        return (
                                            <div key={opt.id || optIdx} className="col-12 col-md-6">
                                                <div className={`p-2 rounded-2 border text-2xs d-flex align-items-center gap-2 ${optStyle}`}>
                                                    <span className="fw-bold">{letter}.</span>
                                                    <span className="flex-grow-1 text-break">{opt.option_text}</span>
                                                    {isThisCorrect && (
                                                        <i className="bi bi-check-circle-fill text-success" title="Correct Answer" />
                                                    )}
                                                    {isThisSelected && !isCorrect && (
                                                        <i className="bi bi-x-circle-fill text-danger" title="Your Choice" />
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Explanation */}
                                {attempt?.explanation && (
                                    <div className="p-2.5 rounded-2 bg-white border border-light-subtle text-2xs text-dark lh-base">
                                        <strong className="text-secondary text-2xs text-uppercase d-block mb-1">
                                            Verified Explanation:
                                        </strong>
                                        <p className="mb-0 text-break">{attempt.explanation}</p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 4. Bottom Navigation Actions */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-5">
                <Button
                    variant="white"
                    size="sm"
                    className="text-xs px-3.5 py-2 border border-light-subtle shadow-2xs d-inline-flex align-items-center gap-1.5"
                    onClick={onExit}
                >
                    <i className="bi bi-arrow-left" aria-hidden="true" />
                    <span>Back to Question Bank</span>
                </Button>

                <div className="d-flex align-items-center gap-2">
                    <Button
                        variant="gradient"
                        size="sm"
                        className="text-xs px-4 py-2 shadow-sm d-inline-flex align-items-center gap-1.5"
                        onClick={onRestart}
                    >
                        <i className="bi bi-arrow-repeat fs-6" aria-hidden="true" />
                        <span>Practise Again</span>
                    </Button>
                </div>
            </div>
        </div>
    );
}
