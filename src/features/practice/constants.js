/**
 * Practice Constants for Stage 7 & Stage F9 (Format-Aware Practice)
 */

export const DIFFICULTY = Object.freeze({
    EASY: 'easy',
    MEDIUM: 'medium',
    HARD: 'hard',
});

export const DIFFICULTY_LABELS = Object.freeze({
    [DIFFICULTY.EASY]: 'Easy',
    [DIFFICULTY.MEDIUM]: 'Medium',
    [DIFFICULTY.HARD]: 'Hard',
});

export const DIFFICULTY_BADGES = Object.freeze({
    [DIFFICULTY.EASY]: 'badge-soft-success',
    [DIFFICULTY.MEDIUM]: 'badge-soft-warning',
    [DIFFICULTY.HARD]: 'badge-soft-danger',
});

export const QUESTION_TYPES = Object.freeze({
    MCQ: 'mcq',
    TRUE_FALSE: 'true_false',
    SHORT_ANSWER: 'short_answer',
    LONG_ANSWER: 'long_answer',
});

export const QUESTION_TYPE_LABELS = Object.freeze({
    [QUESTION_TYPES.MCQ]: 'Multiple Choice',
    [QUESTION_TYPES.TRUE_FALSE]: 'True / False',
    [QUESTION_TYPES.SHORT_ANSWER]: 'Short Answer',
    [QUESTION_TYPES.LONG_ANSWER]: 'Long Answer',
});

export const QUESTION_TYPE_SHORT_LABELS = Object.freeze({
    [QUESTION_TYPES.MCQ]: 'MCQ',
    [QUESTION_TYPES.TRUE_FALSE]: 'True/False',
    [QUESTION_TYPES.SHORT_ANSWER]: 'Short Answer',
    [QUESTION_TYPES.LONG_ANSWER]: 'Long Answer',
});

export const QUESTION_TYPE_BADGES = Object.freeze({
    [QUESTION_TYPES.MCQ]: 'badge-soft-primary',
    [QUESTION_TYPES.TRUE_FALSE]: 'badge-soft-info',
    [QUESTION_TYPES.SHORT_ANSWER]: 'badge-soft-warning',
    [QUESTION_TYPES.LONG_ANSWER]: 'badge-soft-purple',
});

export const QUESTION_TYPE_ICONS = Object.freeze({
    [QUESTION_TYPES.MCQ]: 'bi-ui-radios',
    [QUESTION_TYPES.TRUE_FALSE]: 'bi-check2-circle',
    [QUESTION_TYPES.SHORT_ANSWER]: 'bi-card-text',
    [QUESTION_TYPES.LONG_ANSWER]: 'bi-text-paragraph',
});

export const QUESTION_TYPE_OPTIONS = Object.freeze([
    {
        value: QUESTION_TYPES.MCQ,
        label: 'Multiple Choice',
        shortLabel: 'MCQ',
        icon: 'bi-ui-radios',
        description: 'Single-select question with 4 options and automated marking',
    },
    {
        value: QUESTION_TYPES.TRUE_FALSE,
        label: 'True / False',
        shortLabel: 'True/False',
        icon: 'bi-check2-circle',
        description: 'Binary conceptual statement with immediate verification',
    },
    {
        value: QUESTION_TYPES.SHORT_ANSWER,
        label: 'Short Answer',
        shortLabel: 'Short',
        icon: 'bi-card-text',
        description: 'Concise written explanation with rubric and self-assessment',
    },
    {
        value: QUESTION_TYPES.LONG_ANSWER,
        label: 'Long Answer',
        shortLabel: 'Long',
        icon: 'bi-text-paragraph',
        description: 'Comprehensive written response with key benchmarks and rubric',
    },
]);

export const MIN_QUESTIONS_GEN = 1;
export const MAX_QUESTIONS_GEN = 20;
export const DEFAULT_QUESTIONS_GEN = 5;

export const MIN_SESSION_QUESTIONS = 1;
export const MAX_SESSION_QUESTIONS = 50;
export const MAX_WRITTEN_ANSWER_LENGTH = 20_000;

export const PRACTICE_MODES = Object.freeze({
    GENERATED: 'generated',
    PAST_PAPER: 'past-paper',
    BRANCH: 'branch',
});

export const MAX_PAST_PAPER_LIMIT = 100;

export const BRANCH_MIN_PER_TOPIC = 1;
export const BRANCH_MAX_PER_TOPIC = 20;
export const BRANCH_DEFAULT_PER_TOPIC = 5;
export const BRANCH_MIN_TOTAL = 1;
export const BRANCH_MAX_TOTAL = 50;
export const BRANCH_DEFAULT_TOTAL = 50;

// Gemini generation can take up to 60s
export const GENERATE_TIMEOUT_MS = 60_000;

const KNOWN_QUESTION_TYPES = new Set(Object.values(QUESTION_TYPES));

/**
 * Resolves a question's format safely without blindly treating empty/corrupt rows as MCQ.
 * Returns q.question_type if set to a known format, 'mcq' for legacy rows that carry options, or 'unknown' otherwise.
 */
export function getQuestionType(question) {
    if (!question || typeof question !== 'object') return 'unknown';
    if (question.question_type) {
        return KNOWN_QUESTION_TYPES.has(question.question_type)
            ? question.question_type
            : 'unknown';
    }
    if (Array.isArray(question.options) && question.options.length > 0) {
        return QUESTION_TYPES.MCQ;
    }
    return 'unknown';
}
