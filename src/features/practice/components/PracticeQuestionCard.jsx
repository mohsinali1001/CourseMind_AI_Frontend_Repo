import { useState } from 'react';
import { DIFFICULTY_BADGES, DIFFICULTY_LABELS } from '../constants';
import Button from '@/components/ui/Button';

/**
 * PracticeQuestionCard - Spacious, elevated card representing an MCQ in the question bank.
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
                {/* 1. Selection Checkbox Column (zero negative margins) */}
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
                            <span className={`badge ${difficultyBadgeClass} rounded-pill text-2xs fw-semibold px-2.5 py-1`}>
                                {difficultyLabel}
                            </span>
                            {topicName && (
                                <span
                                    className="badge badge-soft-primary rounded-pill text-2xs fw-medium px-2.5 py-1 text-truncate d-inline-flex align-items-center gap-1.5"
                                    style={{ maxWidth: 300 }}
                                    title={topicName}
                                >
                                    <i className="bi bi-folder2-open text-primary" aria-hidden="true" />
                                    <span>{topicName}</span>
                                </span>
                            )}
                            <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-1">
                                {options.length} options
                            </span>
                        </div>

                        {/* Quick Solo Practice Action */}
                        <div className="d-flex align-items-center gap-2 flex-shrink-0">
                            <Button
                                variant="white"
                                size="sm"
                                className="text-2xs px-3 py-1.5 border border-light-subtle shadow-2xs text-primary hover-bg-primary hover-text-white d-inline-flex align-items-center gap-1.5 rounded-2"
                                onClick={() => onQuickPractice?.(question.id)}
                                title="Practise this question solo in a quick 1-question session"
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

                    {/* Options Preview Bar */}
                    <div className="d-flex align-items-center justify-content-between pt-0.5">
                        <button
                            type="button"
                            className="btn btn-sm btn-light border border-light-subtle text-secondary text-2xs px-3 py-1.5 rounded-pill d-inline-flex align-items-center gap-2 hover-text-primary transition-all"
                            onClick={() => setShowOptions((prev) => !prev)}
                        >
                            <i className="bi bi-list-check text-primary" aria-hidden="true" />
                            <span>
                                {showOptions ? 'Hide options preview' : `Preview ${options.length} options`}
                            </span>
                            <i
                                className={`bi bi-chevron-${showOptions ? 'up' : 'down'} text-muted`}
                                style={{ fontSize: '0.65rem' }}
                                aria-hidden="true"
                            />
                        </button>
                    </div>

                    {/* Expandable Options Preview Grid */}
                    {showOptions && (
                        <div className="mt-3.5 pt-3 border-top border-light-subtle">
                            <div className="row g-2.5">
                                {options.map((opt, optIndex) => {
                                    const letter = String.fromCharCode(65 + optIndex);
                                    return (
                                        <div key={opt.id || optIndex} className="col-12 col-md-6">
                                            <div className="d-flex align-items-center gap-2.5 p-2.5 px-3 rounded-3 bg-light border border-light-subtle text-xs text-dark">
                                                <span
                                                    className="badge bg-white border border-light-subtle text-dark fw-bold text-2xs rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 shadow-2xs"
                                                    style={{ width: 24, height: 24 }}
                                                >
                                                    {letter}
                                                </span>
                                                <span className="text-break fw-medium">{opt.option_text}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
