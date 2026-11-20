import { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import { DIFFICULTY_BADGES, DIFFICULTY_LABELS } from '../constants';

/**
 * PracticeSessionRunner - Unified interactive testing console for active MCQ practice.
 */
export default function PracticeSessionRunner({
    session,
    currentIndex = 0,
    currentQuestion,
    selectedOptionId,
    onSelectOption,
    hasAnsweredCurrent = false,
    currentAttempt = null,
    onSubmitAttempt,
    isSubmitting = false,
    onNextQuestion,
    onExitSession,
    attempts = {},
}) {
    const totalQuestions = session?.questions?.length || 0;
    const answeredCount = Object.keys(attempts).length;
    const correctCount = Object.values(attempts).filter((a) => a.is_correct).length;

    // Per-question live timer
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [prevIndex, setPrevIndex] = useState(currentIndex);

    if (currentIndex !== prevIndex) {
        setPrevIndex(currentIndex);
        setElapsedSeconds(0);
    }

    useEffect(() => {
        if (hasAnsweredCurrent) return;

        const interval = setInterval(() => {
            setElapsedSeconds((prev) => prev + 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [hasAnsweredCurrent]);

    const displaySeconds =
        hasAnsweredCurrent && currentAttempt?.timeSpentSeconds
            ? currentAttempt.timeSpentSeconds
            : elapsedSeconds;

    if (!currentQuestion) {
        return (
            <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
                <p className="text-secondary text-sm mb-3">No active question found in session.</p>
                <Button variant="primary" size="sm" onClick={onExitSession}>
                    Back to Question Bank
                </Button>
            </div>
        );
    }

    const difficultyBadgeClass =
        DIFFICULTY_BADGES[currentQuestion.difficulty] || 'badge-soft-secondary';
    const difficultyLabel =
        DIFFICULTY_LABELS[currentQuestion.difficulty] || currentQuestion.difficulty || 'Medium';

    const isLastQuestion = currentIndex >= totalQuestions - 1;
    const progressPercent = Math.round(
        ((currentIndex + (hasAnsweredCurrent ? 1 : 0)) / totalQuestions) * 100
    );

    const formatTimer = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (!selectedOptionId || isSubmitting || hasAnsweredCurrent) return;
        onSubmitAttempt({
            question_id: currentQuestion.id,
            selected_option_id: selectedOptionId,
            response_time_seconds: Math.max(1, elapsedSeconds),
        });
    };

    return (
        <div className="practice-runner mx-auto" style={{ maxWidth: 900 }}>
            {/* Unified Practice Console Card */}
            <div className="card border border-light-subtle rounded-4 bg-white shadow-sm overflow-hidden practice-console-card">
                {/* 1. Console Header Strip */}
                <div className="p-3.5 p-md-4 border-bottom border-light-subtle bg-white">
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-2.5">
                        <div className="d-flex align-items-center gap-2">
                            <span className="badge badge-soft-primary rounded-pill text-xs fw-bold px-3 py-1">
                                Question {currentIndex + 1} of {totalQuestions}
                            </span>
                            <span className="text-secondary text-2xs ms-1">
                                ({answeredCount} answered • {correctCount} correct)
                            </span>
                        </div>

                        <div className="d-flex align-items-center gap-2.5">
                            {/* Live Timer Pill */}
                            <div
                                className="d-inline-flex align-items-center gap-1.5 px-3 py-1 rounded-pill bg-light border border-light-subtle text-xs text-dark font-monospace fw-semibold"
                                title="Time spent on this question"
                            >
                                <i className="bi bi-stopwatch text-primary" aria-hidden="true" />
                                <span>{formatTimer(displaySeconds)}</span>
                            </div>

                            {/* Exit Session Button */}
                            <button
                                type="button"
                                className="btn btn-ghost btn-sm text-secondary hover-text-danger text-xs px-2.5 py-1 d-inline-flex align-items-center gap-1 rounded-2"
                                onClick={onExitSession}
                                title="Leave active test session"
                            >
                                <i className="bi bi-box-arrow-left" aria-hidden="true" />
                                <span>Exit</span>
                            </button>
                        </div>
                    </div>

                    {/* Integrated Continuous Progress Bar */}
                    <div
                        className="progress rounded-pill bg-light border border-light-subtle"
                        style={{ height: 6 }}
                        role="progressbar"
                        aria-valuenow={progressPercent}
                        aria-valuemin="0"
                        aria-valuemax="100"
                    >
                        <div
                            className="progress-bar transition-all rounded-pill"
                            style={{
                                width: `${progressPercent}%`,
                                background: 'var(--cm-gradient, linear-gradient(135deg, #6366f1 0%, #a855f7 100%))',
                            }}
                        />
                    </div>
                </div>

                {/* 2. Question Console Body */}
                <div className="p-4 p-md-5 bg-white">
                    {/* Metadata Header */}
                    <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                        <div className="d-flex align-items-center gap-2">
                            <span className="text-secondary text-2xs fw-bold text-uppercase letter-spacing-wide">
                                Question {currentIndex + 1}
                            </span>
                            <span className={`badge ${difficultyBadgeClass} rounded-pill text-2xs fw-semibold px-2.5 py-0.5`}>
                                {difficultyLabel}
                            </span>
                        </div>
                    </div>

                    {/* Question Prompt */}
                    <h2 className="fs-5 fw-bold text-dark mb-4 lh-base text-break">
                        {currentQuestion.question_text}
                    </h2>

                    {/* Options List */}
                    <div className="d-flex flex-column gap-2.5 mb-4">
                        {currentQuestion.options?.map((option, optIdx) => {
                            const letter = String.fromCharCode(65 + optIdx);
                            const isSelected = selectedOptionId === option.id;
                            const isCorrectOption =
                                hasAnsweredCurrent &&
                                currentAttempt?.correct_option?.id === option.id;
                            const isChosenWrong =
                                hasAnsweredCurrent &&
                                isSelected &&
                                !currentAttempt?.is_correct;

                            let optionClass = 'border-light-subtle bg-white hover-border-primary hover-bg-light';
                            let badgeBg = 'bg-light text-secondary border border-light-subtle';

                            if (hasAnsweredCurrent) {
                                if (isCorrectOption) {
                                    optionClass = 'border-success bg-success bg-opacity-10 text-success-emphasis';
                                    badgeBg = 'bg-success text-white border-0';
                                } else if (isChosenWrong) {
                                    optionClass = 'border-danger bg-danger bg-opacity-10 text-danger-emphasis';
                                    badgeBg = 'bg-danger text-white border-0';
                                } else {
                                    optionClass = 'border-light-subtle bg-light text-muted opacity-50';
                                    badgeBg = 'bg-white text-muted border border-light-subtle';
                                }
                            } else if (isSelected) {
                                optionClass = 'border-primary bg-primary bg-opacity-10 text-primary shadow-xs';
                                badgeBg = 'bg-primary text-white border-0';
                            }

                            return (
                                <div
                                    key={option.id || optIdx}
                                    className={`d-flex align-items-center gap-3 p-3.5 rounded-3 border transition-all cursor-pointer practice-option-item ${optionClass}`}
                                    onClick={() => {
                                        if (!hasAnsweredCurrent) {
                                            onSelectOption(option.id);
                                        }
                                    }}
                                    role="button"
                                    tabIndex={hasAnsweredCurrent ? -1 : 0}
                                    onKeyDown={(e) => {
                                        if ((e.key === ' ' || e.key === 'Enter') && !hasAnsweredCurrent) {
                                            onSelectOption(option.id);
                                        }
                                    }}
                                >
                                    <span
                                        className={`rounded-circle d-flex align-items-center justify-content-center fw-bold text-xs flex-shrink-0 transition-all ${badgeBg}`}
                                        style={{ width: 34, height: 34 }}
                                    >
                                        {letter}
                                    </span>
                                    <div className="flex-grow-1 text-sm fw-medium text-break">
                                        {option.option_text}
                                    </div>
                                    {hasAnsweredCurrent && isCorrectOption && (
                                        <span className="badge badge-soft-success rounded-pill text-2xs fw-bold px-2.5 py-1 d-flex align-items-center gap-1 flex-shrink-0">
                                            <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                            <span>Correct Answer</span>
                                        </span>
                                    )}
                                    {hasAnsweredCurrent && isChosenWrong && (
                                        <span className="badge badge-soft-danger rounded-pill text-2xs fw-bold px-2.5 py-1 d-flex align-items-center gap-1 flex-shrink-0">
                                            <i className="bi bi-x-circle-fill" aria-hidden="true" />
                                            <span>Your Answer</span>
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Verified Academic Explanation Banner */}
                    {hasAnsweredCurrent && (
                        <div
                            className={`p-4 rounded-3 mb-4 border transition-all ${
                                currentAttempt?.is_correct
                                    ? 'bg-success bg-opacity-10 border-success border-opacity-30'
                                    : 'bg-warning bg-opacity-10 border-warning border-opacity-30'
                            }`}
                        >
                            <div className="d-flex align-items-start gap-3">
                                <div className="flex-shrink-0 mt-0.5">
                                    {currentAttempt?.is_correct ? (
                                        <i className="bi bi-check-circle-fill text-success fs-4" aria-hidden="true" />
                                    ) : (
                                        <i className="bi bi-info-circle-fill text-warning fs-4" aria-hidden="true" />
                                    )}
                                </div>
                                <div className="flex-grow-1">
                                    <h3
                                        className={`fs-6 fw-bold mb-1.5 ${
                                            currentAttempt?.is_correct ? 'text-success' : 'text-warning-emphasis'
                                        }`}
                                    >
                                        {currentAttempt?.is_correct
                                            ? 'Correct! Great understanding.'
                                            : 'Incorrect. Review the verified explanation:'}
                                    </h3>
                                    {currentAttempt?.explanation && (
                                        <div className="text-dark text-xs lh-base">
                                            <strong className="text-secondary text-2xs text-uppercase d-block mb-1">
                                                Verified Academic Explanation:
                                            </strong>
                                            <p className="mb-0 text-break">{currentAttempt.explanation}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 3. Console Footer Action Dock */}
                <div className="p-3.5 p-md-4 border-top border-light-subtle bg-light-subtle d-flex flex-wrap align-items-center justify-content-between gap-3">
                    <span className="text-secondary text-xs d-flex align-items-center gap-1.5">
                        <i
                            className={`bi bi-${hasAnsweredCurrent ? 'check2-circle text-success' : 'info-circle'}`}
                            aria-hidden="true"
                        />
                        <span>
                            {hasAnsweredCurrent
                                ? 'Answer recorded in session. Press Next to continue.'
                                : 'Select one option above and submit your answer.'}
                        </span>
                    </span>

                    {!hasAnsweredCurrent ? (
                        <Button
                            variant="gradient"
                            size="sm"
                            className="text-xs px-4 py-2 shadow-sm d-inline-flex align-items-center gap-1.5"
                            disabled={!selectedOptionId || isSubmitting}
                            isLoading={isSubmitting}
                            onClick={handleFormSubmit}
                        >
                            <span>Submit Answer</span>
                            <i className="bi bi-arrow-right-short fs-5" aria-hidden="true" />
                        </Button>
                    ) : (
                        <Button
                            variant="gradient"
                            size="sm"
                            className="text-xs px-4 py-2 shadow-sm d-inline-flex align-items-center gap-1.5"
                            onClick={onNextQuestion}
                        >
                            <span>{isLastQuestion ? 'View Results' : 'Next Question'}</span>
                            <i
                                className={`bi bi-${isLastQuestion ? 'trophy' : 'arrow-right'} fs-6`}
                                aria-hidden="true"
                            />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
