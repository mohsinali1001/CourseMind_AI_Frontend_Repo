import { useState } from 'react';
import {
    DIFFICULTY_BADGES,
    DIFFICULTY_LABELS,
    QUESTION_TYPES,
    QUESTION_TYPE_BADGES,
    QUESTION_TYPE_ICONS,
    QUESTION_TYPE_SHORT_LABELS,
    getQuestionType,
} from '../constants';
import Button from '@/components/ui/Button';

/**
 * PracticeQuestionCard - Elevated card representing a practice question in the question bank.
 * Displays question format badge (MCQ, True/False, Short Answer, Long Answer), difficulty,
 * topic name, and options preview (for objective formats) without revealing answers.
 */
export default function PracticeQuestionCard({
    question,
    index,
    isSelected = false,
    onToggleSelect,
    onQuickPractice,
    topicName,
}) {
    const [showOptions, setShowOptions] = useState(false);

    const difficultyBadgeClass =
        DIFFICULTY_BADGES[question.difficulty] || 'badge-soft-secondary';
    const difficultyLabel =
        DIFFICULTY_LABELS[question.difficulty] || question.difficulty || 'Medium';

    const questionType = getQuestionType(question);
    const isUnknown = questionType === 'unknown';
    const formatLabel = isUnknown
        ? 'Unavailable'
        : QUESTION_TYPE_SHORT_LABELS[questionType] || 'Unavailable';
    const formatBadgeClass = isUnknown
        ? 'badge-soft-secondary'
        : QUESTION_TYPE_BADGES[questionType] || 'badge-soft-secondary';
    const formatIcon = isUnknown
        ? 'bi-question-circle'
        : QUESTION_TYPE_ICONS[questionType] || 'bi-question-circle';

    const isWritten =
        questionType === QUESTION_TYPES.SHORT_ANSWER ||
        questionType === QUESTION_TYPES.LONG_ANSWER;

    const options = Array.isArray(question.options) ? question.options : [];

    return (
        <div
            className={`card border transition-all rounded-4 p-3.5 p-md-4 bg-white practice-question-card ${
                isSelected
                    ? 'is-selected border-primary shadow-xs'
                    : 'border-light-subtle shadow-2xs hover-shadow-sm'
            }`}
        >
            <div className="d-flex align-items-start gap-3">
                {/* 1. Selection Checkbox Column */}
                <div className="pt-1 flex-shrink-0">
                    <div className="form-check m-0 p-0 d-flex align-items-center justify-content-center">
                        <input
                            type="checkbox"
                            className="form-check-input cursor-pointer m-0"
                            checked={isSelected}
                            onChange={() => onToggleSelect?.(question.id)}
                            id={`q-check-${question.id}`}
                            aria-label={`Select question ${index + 1}`}
                            style={{ width: 19, height: 19 }}
                        />
                    </div>
                </div>

                {/* 2. Main Question Card Content */}
                <div className="flex-grow-1 min-w-0">
                    {/* Top Metadata & Action Row */}
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2.5 mb-3">
                        <div className="d-flex align-items-center gap-2 flex-wrap">
                            <span className="badge bg-light text-dark border border-light-subtle fw-bold text-2xs px-2.5 py-1 rounded-pill">
                                Q{index + 1}
                            </span>

                            {/* Format Badge (Stage F9) */}
                            <span
                                className={`badge ${formatBadgeClass} rounded-pill text-2xs fw-semibold px-2.5 py-1 d-inline-flex align-items-center gap-1`}
                            >
                                <i className={`bi ${formatIcon}`} aria-hidden="true" />
                                <span>{formatLabel}</span>
                            </span>

                            {/* Difficulty Badge */}
                            <span className={`badge ${difficultyBadgeClass} rounded-pill text-2xs fw-semibold px-2.5 py-1`}>
                                {difficultyLabel}
                            </span>

                            {/* Topic Name */}
                            {topicName && (
                                <span
                                    className="badge badge-soft-primary rounded-pill text-2xs fw-medium px-2.5 py-1 text-truncate d-inline-flex align-items-center gap-1.5"
                                    style={{ maxWidth: 260 }}
                                    title={topicName}
                                >
                                    <i className="bi bi-folder2-open text-primary" aria-hidden="true" />
                                    <span>{topicName}</span>
                                </span>
                            )}

                            {/* Options or Written indicator */}
                            {isUnknown ? null : isWritten ? (
                                <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-1">
                                    {question.max_marks ? `Max ${question.max_marks} marks` : 'Written rubric'}
                                </span>
                            ) : (
                                <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-1">
                                    {options.length} {questionType === QUESTION_TYPES.TRUE_FALSE ? 'statements' : 'options'}
                                </span>
                            )}
                        </div>

                        {/* Quick Solo Practice Action */}
                        <div className="d-flex align-items-center gap-2 flex-shrink-0">
                            <Button
                                variant="white"
                                size="sm"
                                className="text-2xs px-3 py-1.5 border border-light-subtle shadow-2xs text-primary hover-bg-primary hover-text-white d-inline-flex align-items-center gap-1.5 rounded-2"
                                onClick={() => onQuickPractice?.(question.id)}
                                disabled={isUnknown}
                                title={
                                    isUnknown
                                        ? 'Question format unavailable'
                                        : 'Practise this question in a quick solo session'
                                }
                            >
                                <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                                <span>Practise Now</span>
                            </Button>
                        </div>
                    </div>

                    {/* Question Prompt */}
                    <h3 className="fs-6 fw-bold text-dark mb-3 lh-base text-break">
                        {question.question_text}
                    </h3>

                    {isUnknown && (
                        <div
                            className="alert alert-light border border-light-subtle text-secondary text-xs py-2 px-3 mb-0 d-inline-flex align-items-center gap-2"
                            role="status"
                        >
                            <i className="bi bi-exclamation-circle text-warning" aria-hidden="true" />
                            <span>Question format unavailable</span>
                        </div>
                    )}

                    {/* Options Preview Bar for Objective Formats */}
                    {!isUnknown && !isWritten && options.length > 0 && (
                        <div className="d-flex align-items-center justify-content-between pt-0.5">
                            <button
                                type="button"
                                className="btn btn-sm btn-light border border-light-subtle text-secondary text-2xs px-3 py-1.5 rounded-pill d-inline-flex align-items-center gap-2 hover-text-primary transition-all"
                                onClick={() => setShowOptions((prev) => !prev)}
                                aria-expanded={showOptions}
                                aria-controls={`options-preview-${question.id}`}
                            >
                                <i className={`bi bi-${showOptions ? 'eye-slash' : 'eye'}`} aria-hidden="true" />
                                <span>
                                    {showOptions
                                        ? 'Hide options'
                                        : `Preview ${options.length} options`}
                                </span>
                            </button>
                        </div>
                    )}

                    {/* Collapsible Options Preview (Answers Hidden) */}
                    {!isUnknown && !isWritten && showOptions && options.length > 0 && (
                        <div
                            id={`options-preview-${question.id}`}
                            className="mt-3 p-3 rounded-3 bg-light border border-light-subtle"
                        >
                            <p className="text-2xs text-muted fw-bold mb-2 text-uppercase tracking-wider">
                                Answer Options (Answers hidden during bank preview)
                            </p>
                            <div className="d-flex flex-column gap-1.5">
                                {options.map((opt, optIdx) => (
                                    <div
                                        key={opt.id || optIdx}
                                        className="d-flex align-items-center gap-2 text-xs text-dark p-2 rounded-2 bg-white border border-light-subtle"
                                    >
                                        <span className="badge bg-light text-secondary border border-light-subtle rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 22, height: 22 }}>
                                            {String.fromCharCode(65 + optIdx)}
                                        </span>
                                        <span className="text-break">{opt.option_text}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
