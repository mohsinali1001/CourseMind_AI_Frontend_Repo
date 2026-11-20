import Button from '@/components/ui/Button';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

/**
 * QuizDuelQuestionPanel - Question display, square selector prompt, options, and move feedback.
 *
 * Props:
 *  question          { id, question_text, options }
 *  selectedPosition  number | null (0-8)
 *  selectedOptionId  string | null
 *  onSelectOption    (optionId) => void
 *  onSubmitAnswer    () => void
 *  isSubmitting      boolean
 *  lastFeedback      { is_correct, correct_option, explanation, ai_move, ai_algorithm } | null
 */
export default function QuizDuelQuestionPanel({
    question,
    selectedPosition = null,
    selectedOptionId = null,
    onSelectOption,
    onSubmitAnswer,
    isSubmitting = false,
    lastFeedback = null,
}) {
    const hasPosition = selectedPosition !== null;
    const hasOption = Boolean(selectedOptionId);
    const canSubmit = hasPosition && hasOption && !isSubmitting;

    const options = question?.options ?? [];

    return (
        <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs quiz-duel-question-card h-100 d-flex flex-column justify-content-between">
            <div>
                {/* Step indicator banner */}
                <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom border-light-subtle flex-wrap gap-2">
                    <div className="d-flex align-items-center gap-2">
                        {/* Step 1 badge */}
                        <div
                            className={`badge rounded-pill px-2.5 py-1 text-2xs fw-semibold d-inline-flex align-items-center gap-1.5 ${
                                hasPosition
                                    ? 'bg-primary-subtle text-primary border border-primary-subtle'
                                    : 'bg-warning-subtle text-warning-emphasis border border-warning-subtle animate-pulse'
                            }`}
                        >
                            {hasPosition ? (
                                <>
                                    <i className="bi bi-check-circle-fill text-primary" aria-hidden="true" />
                                    <span>Target: Square #{selectedPosition + 1}</span>
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-cursor-fill text-warning" aria-hidden="true" />
                                    <span>Step 1: Choose square on grid</span>
                                </>
                            )}
                        </div>

                        {/* Step 2 badge */}
                        <div
                            className={`badge rounded-pill px-2.5 py-1 text-2xs fw-semibold d-inline-flex align-items-center gap-1.5 ${
                                hasOption
                                    ? 'bg-primary-subtle text-primary border border-primary-subtle'
                                    : 'bg-light text-secondary border border-light-subtle'
                            }`}
                        >
                            {hasOption ? (
                                <>
                                    <i className="bi bi-check-circle-fill text-primary" aria-hidden="true" />
                                    <span>Answer selected</span>
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-ui-checks text-secondary" aria-hidden="true" />
                                    <span>Step 2: Select answer</span>
                                </>
                            )}
                        </div>
                    </div>

                    <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1">
                        MCQ Duel
                    </span>
                </div>

                {/* Last Turn Feedback Callout */}
                {lastFeedback && (
                    <div
                        className={`alert p-3 rounded-3 mb-3.5 border ${
                            lastFeedback.is_correct
                                ? 'bg-success-subtle text-success-emphasis border-success-subtle'
                                : 'bg-danger-subtle text-danger-emphasis border-danger-subtle'
                        }`}
                        role="alert"
                    >
                        <div className="d-flex align-items-start gap-2.5">
                            <i
                                className={`bi ${
                                    lastFeedback.is_correct
                                        ? 'bi-check-circle-fill fs-5 text-success'
                                        : 'bi-x-circle-fill fs-5 text-danger'
                                } flex-shrink-0 mt-0.5`}
                                aria-hidden="true"
                            />
                            <div className="min-w-0 w-100">
                                <div className="fw-bold text-xs d-flex align-items-center justify-content-between flex-wrap gap-1">
                                    <span>
                                        {lastFeedback.is_correct
                                            ? 'Great job! Correct answer — square claimed with "X".'
                                            : 'Incorrect answer — square was NOT claimed.'}
                                    </span>
                                    {lastFeedback.correct_option && !lastFeedback.is_correct && (
                                        <span className="badge bg-danger text-white text-2xs px-2 py-0.5 rounded-pill">
                                            Correct: {lastFeedback.correct_option}
                                        </span>
                                    )}
                                </div>

                                {lastFeedback.explanation && (
                                    <p className="text-2xs mb-1.5 mt-1 text-secondary" style={{ lineHeight: 1.5 }}>
                                        {lastFeedback.explanation}
                                    </p>
                                )}

                                {lastFeedback.ai_move !== null && (
                                    <div className="text-2xs text-secondary pt-1 border-top border-light-subtle d-flex align-items-center gap-1.5">
                                        <i className="bi bi-cpu text-purple" style={{ color: '#8b5cf6' }} />
                                        <span>
                                            AI placed <strong>"O"</strong> at <strong>Square #{lastFeedback.ai_move + 1}</strong> via {lastFeedback.ai_algorithm || 'Minimax'}.
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Question Text */}
                {question ? (
                    <div className="mb-4">
                        <div className="d-flex align-items-center gap-2 mb-2">
                            <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5 font-monospace">
                                QUESTION
                            </span>
                        </div>
                        <h2 className="fs-6 fw-bold text-dark lh-base mb-3">
                            {question.question_text}
                        </h2>

                        {/* Options */}
                        <div className="d-flex flex-column gap-2" role="radiogroup" aria-label="Question options">
                            {options.map((option, index) => {
                                const isSelected = selectedOptionId === option.id;
                                const letter = OPTION_LETTERS[index] || String(index + 1);

                                return (
                                    <button
                                        key={option.id}
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        disabled={isSubmitting}
                                        className={`d-flex align-items-center text-start p-3 rounded-3 border transition-all ${
                                            isSelected
                                                ? 'bg-primary-subtle border-primary text-primary-emphasis shadow-2xs'
                                                : 'bg-white border-light-subtle text-dark hover-border-primary'
                                        }`}
                                        onClick={() => onSelectOption(option.id)}
                                        style={{
                                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                            outline: 'none',
                                        }}
                                    >
                                        <span
                                            className={`rounded-circle d-flex align-items-center justify-content-center text-xs fw-bold flex-shrink-0 me-2.5 ${
                                                isSelected
                                                    ? 'bg-primary text-white shadow-xs'
                                                    : 'bg-light text-secondary border border-light-subtle'
                                            }`}
                                            style={{ width: 28, height: 28 }}
                                        >
                                            {letter}
                                        </span>
                                        <span className="text-xs fw-medium flex-grow-1" style={{ lineHeight: 1.45 }}>
                                            {option.option_text}
                                        </span>
                                        {isSelected && (
                                            <i className="bi bi-check-circle-fill text-primary ms-2" aria-hidden="true" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-4 text-muted text-xs">
                        No active question available.
                    </div>
                )}
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-top border-light-subtle mt-2">
                <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2.5">
                    <div className="text-2xs text-secondary">
                        {!hasPosition ? (
                            <span className="text-warning-emphasis d-inline-flex align-items-center gap-1">
                                <i className="bi bi-info-circle me-1" />
                                Pick an empty cell on the board to target.
                            </span>
                        ) : !hasOption ? (
                            <span className="text-secondary d-inline-flex align-items-center gap-1">
                                <i className="bi bi-info-circle me-1" />
                                Choose an option above.
                            </span>
                        ) : (
                            <span className="text-success d-inline-flex align-items-center gap-1">
                                <i className="bi bi-check2 me-1" />
                                Ready to play your move on square #{selectedPosition + 1}.
                            </span>
                        )}
                    </div>

                    <Button
                        variant="gradient"
                        size="sm"
                        disabled={!canSubmit}
                        isLoading={isSubmitting}
                        onClick={onSubmitAnswer}
                        className="px-4 py-2 text-xs fw-semibold shadow-2xs d-inline-flex align-items-center justify-content-center gap-2"
                    >
                        <span>Confirm Move</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
