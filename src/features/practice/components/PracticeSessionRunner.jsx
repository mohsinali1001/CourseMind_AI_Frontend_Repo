import { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import WrittenAnswerInput from './WrittenAnswerInput';
import ModelAnswerPanel from './ModelAnswerPanel';
import PastPaperAnswerCard from './PastPaperAnswerCard';
import BranchCoveragePanel from './BranchCoveragePanel';
import MistakeFollowUpCard from './MistakeFollowUpCard';
import {
    DIFFICULTY_BADGES,
    DIFFICULTY_LABELS,
    QUESTION_TYPES,
    QUESTION_TYPE_BADGES,
    QUESTION_TYPE_ICONS,
    QUESTION_TYPE_SHORT_LABELS,
    getQuestionType,
} from '../constants';

/**
 * PracticeSessionRunner - Interactive testing console for format-aware practice.
 * Supports Multiple Choice, True / False, Short Answer, and Long Answer questions
 * with dual-column academic benchmarking matching the Google Stitch reference.
 */
export default function PracticeSessionRunner({
    courseId,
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
    onPrevQuestion,
    onSelectIndex,
    onExitSession,
    onPractiseTopic,
    attempts = {},
}) {
    const totalQuestions = session?.questions?.length || 0;
    const answeredCount = Object.keys(attempts).length;

    // Per-question live timer
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const [prevIndex, setPrevIndex] = useState(currentIndex);
    const [writtenText, setWrittenText] = useState('');

    if (currentIndex !== prevIndex) {
        setPrevIndex(currentIndex);
        setElapsedSeconds(0);
        setWrittenText('');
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

    const isPastPaperSession = session?.practice_type === 'past_paper';
    const isBranchSession =
        session?.algorithm === 'Depth-First Search' ||
        (Array.isArray(session?.topic_coverage) && session.topic_coverage.length > 0);

    const questionType = getQuestionType(currentQuestion);
    const isUnknown = !isPastPaperSession && questionType === 'unknown';
    const isObjective =
        !isPastPaperSession &&
        (questionType === QUESTION_TYPES.MCQ || questionType === QUESTION_TYPES.TRUE_FALSE);
    const isWritten =
        !isPastPaperSession &&
        (questionType === QUESTION_TYPES.SHORT_ANSWER ||
            questionType === QUESTION_TYPES.LONG_ANSWER);
    const isTrueFalse = questionType === QUESTION_TYPES.TRUE_FALSE;

    const formatLabel = isPastPaperSession
        ? 'Past Paper'
        : isUnknown
          ? 'Unavailable'
          : QUESTION_TYPE_SHORT_LABELS[questionType] || 'Unavailable';
    const formatBadgeClass = isPastPaperSession
        ? 'badge-soft-primary'
        : isUnknown
          ? 'badge-soft-secondary'
          : QUESTION_TYPE_BADGES[questionType] || 'badge-soft-secondary';
    const formatIcon = isPastPaperSession
        ? 'bi-journal-text'
        : isUnknown
          ? 'bi-question-circle'
          : QUESTION_TYPE_ICONS[questionType] || 'bi-question-circle';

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

    // Objective option submit
    const handleObjectiveSubmit = (e) => {
        e?.preventDefault();
        if (!selectedOptionId || isSubmitting || hasAnsweredCurrent) return;
        onSubmitAttempt({
            question_id: currentQuestion.id,
            selected_option_id: selectedOptionId,
            response_time_seconds: Math.max(1, elapsedSeconds),
        });
    };

    // Written answer submit
    const handleWrittenSubmit = (submittedText) => {
        if (!submittedText || isSubmitting || hasAnsweredCurrent) return;
        onSubmitAttempt({
            question_id: currentQuestion.id,
            response_text: submittedText,
            response_time_seconds: Math.max(1, elapsedSeconds),
        });
    };

    const options = Array.isArray(currentQuestion.options) ? currentQuestion.options : [];
    const nextQuestion = session?.questions?.[currentIndex + 1];
    const nextFormat = getQuestionType(nextQuestion);
    const nextFormatLabel = isPastPaperSession
        ? 'Past Paper'
        : nextFormat === 'unknown'
          ? 'Unavailable'
          : QUESTION_TYPE_SHORT_LABELS[nextFormat] || 'Unavailable';

    return (
        <div className="practice-runner mx-auto" style={{ maxWidth: 1040 }}>
            {isBranchSession && (
                <BranchCoveragePanel
                    algorithm={session.algorithm}
                    rootTopicTitle={session.root_topic?.title}
                    topicCoverage={session.topic_coverage}
                />
            )}

            <div className="card border border-light-subtle rounded-4 bg-white shadow-sm overflow-hidden practice-console-card">
                {/* 1. Console Header Strip */}
                <div className="p-3.5 p-md-4 border-bottom border-light-subtle bg-white">
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-2.5">
                        <div className="d-flex align-items-center gap-2 flex-wrap">
                            <span className="badge badge-soft-primary rounded-pill text-xs fw-bold px-3 py-1">
                                Question {currentIndex + 1} of {totalQuestions}
                            </span>

                            <span className={`badge ${formatBadgeClass} rounded-pill text-2xs fw-semibold px-2.5 py-1 d-inline-flex align-items-center gap-1`}>
                                <i className={`bi ${formatIcon}`} aria-hidden="true" />
                                <span>{formatLabel}</span>
                            </span>

                            {!isPastPaperSession && currentQuestion.difficulty && (
                                <span className={`badge ${difficultyBadgeClass} rounded-pill text-2xs fw-semibold px-2.5 py-1`}>
                                    {difficultyLabel}
                                </span>
                            )}

                            {currentQuestion.topic_title && (
                                <span className="badge branch-badge-soft rounded-pill text-2xs fw-semibold px-2.5 py-1">
                                    {currentQuestion.topic_title}
                                </span>
                            )}

                            {(currentQuestion.max_marks != null || currentQuestion.marks != null) && (
                                <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1">
                                    {currentQuestion.max_marks ?? currentQuestion.marks} Marks
                                </span>
                            )}
                        </div>

                        <div className="d-flex align-items-center gap-3">
                            {/* Live Timer */}
                            <div
                                className="d-flex align-items-center gap-1.5 font-monospace text-xs text-secondary bg-light px-2.5 py-1 rounded-pill border border-light-subtle"
                                title="Time spent on this question"
                            >
                                <i className="bi bi-stopwatch text-primary" aria-hidden="true" />
                                <span>{formatTimer(displaySeconds)}</span>
                            </div>

                            {/* Exit button */}
                            <Button
                                variant="white"
                                size="sm"
                                className="text-2xs px-2.5 py-1 border text-secondary hover-text-danger shadow-2xs"
                                onClick={onExitSession}
                                title="Exit practice session"
                            >
                                <i className="bi bi-box-arrow-right me-1" aria-hidden="true" />
                                Exit
                            </Button>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div
                        className="progress rounded-pill bg-light"
                        style={{ height: 6 }}
                        role="progressbar"
                        aria-valuenow={progressPercent}
                        aria-valuemin="0"
                        aria-valuemax="100"
                    >
                        <div
                            className="progress-bar bg-primary rounded-pill transition-all"
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                </div>

                {/* 2. Question Prompt Area */}
                <div className="p-4 p-md-5 border-bottom border-light-subtle bg-white">
                    <h2 className="fs-5 fw-bold text-dark lh-base mb-0 text-break">
                        {currentQuestion.question_text}
                    </h2>
                </div>

                {/* 3. Interactive Answer Surface */}
                <div className="p-4 p-md-5 bg-light-subtle">
                    {/* A. Objective Formats (MCQ & True/False) */}
                    {isObjective && (
                        <form onSubmit={handleObjectiveSubmit} noValidate>
                            <div className={`row g-3 mb-4 ${isTrueFalse ? 'justify-content-center' : ''}`}>
                                {options.map((opt, optIdx) => {
                                    const isChosen = selectedOptionId === opt.id;
                                    const isSubmitted = hasAnsweredCurrent;
                                    const isCorrectOpt =
                                        isSubmitted &&
                                        (currentAttempt?.correct_option?.id === opt.id ||
                                            (currentAttempt?.is_correct && isChosen));
                                    const isWrongOpt =
                                        isSubmitted && isChosen && !currentAttempt?.is_correct;

                                    let cardClass = 'bg-white border-light-subtle hover-bg-subtle';
                                    let badgeClass = 'bg-light text-secondary border-light-subtle';

                                    if (isChosen && !isSubmitted) {
                                        cardClass = 'bg-primary bg-opacity-10 border-primary ring-2 ring-primary shadow-xs';
                                        badgeClass = 'bg-primary text-white border-primary';
                                    } else if (isCorrectOpt) {
                                        cardClass = 'bg-success bg-opacity-10 border-success ring-2 ring-success shadow-xs';
                                        badgeClass = 'bg-success text-white border-success';
                                    } else if (isWrongOpt) {
                                        cardClass = 'bg-danger bg-opacity-10 border-danger ring-2 ring-danger shadow-xs';
                                        badgeClass = 'bg-danger text-white border-danger';
                                    }

                                    const letter = isTrueFalse
                                        ? opt.option_text === 'True'
                                            ? 'T'
                                            : 'F'
                                        : String.fromCharCode(65 + optIdx);

                                    return (
                                        <div
                                            key={opt.id || optIdx}
                                            className={isTrueFalse ? 'col-12 col-sm-6' : 'col-12'}
                                        >
                                            <div
                                                onClick={() => !isSubmitted && onSelectOption(opt.id)}
                                                role="button"
                                                tabIndex={isSubmitted ? -1 : 0}
                                                onKeyDown={(e) => {
                                                    if (!isSubmitted && (e.key === 'Enter' || e.key === ' ')) {
                                                        e.preventDefault();
                                                        onSelectOption(opt.id);
                                                    }
                                                }}
                                                className={`card p-3 p-md-3.5 rounded-3 border cursor-pointer transition-all ${cardClass}`}
                                            >
                                                <div className="d-flex align-items-center gap-3">
                                                    <span
                                                        className={`badge rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 fw-bold border ${badgeClass}`}
                                                        style={{ width: 30, height: 30, fontSize: '0.8125rem' }}
                                                    >
                                                        {letter}
                                                    </span>

                                                    <span className="fs-6 fw-medium text-dark flex-grow-1 text-break">
                                                        {opt.option_text}
                                                    </span>

                                                    {isSubmitted && isCorrectOpt && (
                                                        <i className="bi bi-check-circle-fill text-success fs-5 flex-shrink-0" aria-hidden="true" />
                                                    )}
                                                    {isSubmitted && isWrongOpt && (
                                                        <i className="bi bi-x-circle-fill text-danger fs-5 flex-shrink-0" aria-hidden="true" />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Submit Button for Objective Questions */}
                            {!hasAnsweredCurrent && (
                                <div className="d-flex justify-content-end mb-3">
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="md"
                                        className="text-xs px-4 py-2 shadow-2xs d-inline-flex align-items-center gap-2 fw-semibold"
                                        disabled={!selectedOptionId || isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                                <span>Verifying…</span>
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-check2-circle fs-6" aria-hidden="true" />
                                                <span>Submit Answer</span>
                                            </>
                                        )}
                                    </Button>
                                </div>
                            )}

                            {/* Verified Explanation Card after submission */}
                            {hasAnsweredCurrent && (
                                <div
                                    className={`p-4 rounded-4 border mb-3 transition-all ${currentAttempt?.is_correct
                                        ? 'bg-success bg-opacity-10 border-success border-opacity-25'
                                        : 'bg-danger bg-opacity-10 border-danger border-opacity-25'
                                        }`}
                                >
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                        <i
                                            className={`bi fs-5 ${currentAttempt?.is_correct
                                                ? 'bi-check-circle-fill text-success'
                                                : 'bi-x-circle-fill text-danger'
                                                }`}
                                            aria-hidden="true"
                                        />
                                        <h3
                                            className={`fs-6 fw-bold mb-0 ${currentAttempt?.is_correct ? 'text-success' : 'text-danger'
                                                }`}
                                        >
                                            {currentAttempt?.is_correct ? 'Correct Answer!' : 'Incorrect'}
                                        </h3>
                                    </div>

                                    {currentAttempt?.explanation && (
                                        <p className="text-xs text-dark mb-0 lh-base text-break">
                                            {currentAttempt.explanation}
                                        </p>
                                    )}
                                </div>
                            )}

                            {hasAnsweredCurrent &&
                                currentAttempt?.is_correct === false &&
                                (currentAttempt?.mistake_follow_up || currentAttempt?.source) && (
                                    <MistakeFollowUpCard
                                        courseId={courseId}
                                        followUp={currentAttempt.mistake_follow_up}
                                        source={currentAttempt.source}
                                        fallbackTopicId={currentQuestion.topic_id}
                                        onPractiseTopic={onPractiseTopic}
                                    />
                                )}
                        </form>
                    )}

                    {/* B. Written Formats (Short Answer & Long Answer) */}
                    {isWritten && (
                        <div className="row g-4 align-items-stretch">
                            {/* Left Panel: Student Written Response Editor */}
                            <div className="col-12 col-lg-6">
                                <WrittenAnswerInput
                                    value={writtenText}
                                    onChange={setWrittenText}
                                    onSubmit={handleWrittenSubmit}
                                    isSubmitting={isSubmitting}
                                    hasSubmitted={hasAnsweredCurrent}
                                    submittedResponse={
                                        currentAttempt?.writtenText || currentAttempt?.response_text
                                    }
                                    submittedAt={currentAttempt?.answeredAt}
                                    questionType={questionType}
                                />
                            </div>

                            {/* Right Panel: Academic Self-Assessment Benchmarks */}
                            <div className="col-12 col-lg-6">
                                {hasAnsweredCurrent ? (
                                    <ModelAnswerPanel
                                        expectedAnswer={
                                            currentAttempt?.expected_answer ||
                                            currentQuestion.expected_answer
                                        }
                                        answerRubric={
                                            currentAttempt?.answer_rubric ||
                                            currentQuestion.answer_rubric
                                        }
                                        maxMarks={
                                            currentAttempt?.max_marks ?? currentQuestion.max_marks
                                        }
                                        questionType={questionType}
                                    />
                                ) : (
                                    <div className="d-flex flex-column align-items-center justify-content-center p-5 text-center bg-white border border-line rounded-4 shadow-2xs h-100" style={{ minHeight: 320 }}>
                                        <div
                                            className="rounded-circle bg-light d-flex align-items-center justify-content-center text-primary mb-3"
                                            style={{ width: 52, height: 52 }}
                                        >
                                            <i className="bi bi-award fs-3" aria-hidden="true" />
                                        </div>
                                        <h4 className="fs-6 fw-bold text-dark mb-1">
                                            Academic Benchmarks Locked
                                        </h4>
                                        <p className="text-secondary text-xs mb-0" style={{ maxWidth: 300 }}>
                                            Submit your written response to unlock the model answer benchmarks, key evaluation points, and scoring rubric.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    {/* C. Past-Paper Written Practice (Stage F10A) */}
                    {isPastPaperSession && (
                        <PastPaperAnswerCard
                            question={currentQuestion}
                            value={writtenText}
                            onChange={setWrittenText}
                            onSubmit={handleWrittenSubmit}
                            isSubmitting={isSubmitting}
                            hasSubmitted={hasAnsweredCurrent}
                            submittedResponse={
                                currentAttempt?.writtenText || currentAttempt?.response_text
                            }
                            submittedAt={currentAttempt?.answeredAt}
                        />
                    )}

                    {/* D. Unavailable / Missing Format Fallback */}
                    {isUnknown && (
                        <div
                            className="alert alert-warning rounded-4 border d-flex align-items-center gap-3 mb-0"
                            role="status"
                        >
                            <i className="bi bi-exclamation-triangle-fill fs-5 flex-shrink-0" aria-hidden="true" />
                            <div>
                                <div className="fw-bold text-sm">Question format unavailable</div>
                                <div className="text-xs mb-0">
                                    This question has no format type or answer options attached and cannot be answered interactively.
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 4. Bottom Progression & Action Strip (Stitch design) */}
                <div className="p-3.5 p-md-4 border-top border-light-subtle bg-white d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
                    {/* Progression strip pills */}
                    <div className="d-flex align-items-center gap-1.5 overflow-x-auto w-100 w-sm-auto pb-1 pb-sm-0">
                        {session?.questions?.map((q, idx) => {
                            const isCurrent = idx === currentIndex;
                            const attempt = attempts[q.id];
                            const isAnswered = Boolean(attempt);
                            const qFormat = getQuestionType(q);
                            const qFormatShort = isPastPaperSession
                                ? 'Past Paper'
                                : qFormat === 'unknown'
                                  ? 'Unavailable'
                                  : QUESTION_TYPE_SHORT_LABELS[qFormat] || 'Unavailable';

                            let pillClass = 'bg-light text-secondary border-light-subtle';
                            let statusIcon = null;

                            if (isCurrent) {
                                pillClass = 'bg-primary bg-opacity-10 text-primary border-primary border-opacity-50 fw-bold shadow-2xs';
                            }

                            if (isAnswered) {
                                if (
                                    attempt.marking_status === 'needs_review' ||
                                    attempt.grading_status === 'pending_review' ||
                                    attempt.is_correct == null
                                ) {
                                    statusIcon = <i className="bi bi-clock-fill text-warning text-2xs" aria-hidden="true" />;
                                } else if (attempt.is_correct) {
                                    statusIcon = <i className="bi bi-check-circle-fill text-success text-2xs" aria-hidden="true" />;
                                } else {
                                    statusIcon = <i className="bi bi-x-circle-fill text-danger text-2xs" aria-hidden="true" />;
                                }
                            }

                            return (
                                <button
                                    key={q.id || idx}
                                    type="button"
                                    className={`btn btn-sm text-2xs px-2.5 py-1 rounded-2 border d-inline-flex align-items-center gap-1 flex-shrink-0 transition-all ${pillClass}`}
                                    onClick={() => onSelectIndex?.(idx)}
                                    title={`Go to Question ${idx + 1} (${qFormatShort})`}
                                >
                                    {statusIcon || (
                                        <span
                                            className={`rounded-circle ${isCurrent ? 'bg-primary' : 'bg-secondary bg-opacity-40'}`}
                                            style={{ width: 6, height: 6 }}
                                        />
                                    )}
                                    <span>Q{idx + 1} {qFormatShort}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="d-flex align-items-center gap-2 flex-shrink-0 w-100 w-sm-auto justify-content-end">
                        {currentIndex > 0 && (
                            <Button
                                type="button"
                                variant="white"
                                size="sm"
                                className="text-xs px-3 border shadow-2xs d-inline-flex align-items-center gap-1"
                                onClick={onPrevQuestion}
                            >
                                <i className="bi bi-arrow-left" aria-hidden="true" />
                                <span>Previous</span>
                            </Button>
                        )}

                        {hasAnsweredCurrent && (
                            <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                className="text-xs px-3.5 py-1.5 shadow-2xs d-inline-flex align-items-center gap-1.5 fw-semibold"
                                onClick={onNextQuestion}
                            >
                                <span>
                                    {isLastQuestion
                                        ? 'View Session Results'
                                        : `Next: Question ${currentIndex + 2} (${nextFormatLabel})`}
                                </span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
