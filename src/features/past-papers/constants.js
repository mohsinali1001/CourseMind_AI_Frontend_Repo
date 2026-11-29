export const QUESTION_TYPES = Object.freeze({
    SHORT: 'short',
    LONG: 'long',
    MCQ: 'mcq',
    NUMERICAL: 'numerical',
    UNKNOWN: 'unknown',
});

export const QUESTION_TYPE_CONFIG = Object.freeze({
    [QUESTION_TYPES.SHORT]: {
        label: 'Short Answer',
        shortLabel: 'Short',
        badgeClass: 'badge-soft-primary',
    },
    [QUESTION_TYPES.LONG]: {
        label: 'Long Answer',
        shortLabel: 'Long',
        badgeClass: 'badge-soft-violet',
    },
    [QUESTION_TYPES.MCQ]: {
        label: 'MCQ',
        shortLabel: 'MCQ',
        badgeClass: 'badge-soft-info',
    },
    [QUESTION_TYPES.NUMERICAL]: {
        label: 'Numerical',
        shortLabel: 'Numerical',
        badgeClass: 'badge-soft-warning',
    },
    [QUESTION_TYPES.UNKNOWN]: {
        label: 'Unknown',
        shortLabel: 'Unknown',
        badgeClass: 'badge-soft-neutral',
    },
});

export const REVIEW_STATUSES = Object.freeze({
    PENDING: 'pending',
    REVIEWED: 'reviewed',
    REJECTED: 'rejected',
});

export const REVIEW_STATUS_CONFIG = Object.freeze({
    [REVIEW_STATUSES.PENDING]: {
        label: 'Pending',
        badgeClass: 'badge-soft-warning',
        icon: 'bi-hourglass-split',
        dotColor: '#b54708',
    },
    [REVIEW_STATUSES.REVIEWED]: {
        label: 'Reviewed',
        badgeClass: 'badge-soft-success',
        icon: 'bi-check-circle-fill',
        dotColor: '#027a48',
    },
    [REVIEW_STATUSES.REJECTED]: {
        label: 'Rejected',
        badgeClass: 'badge-soft-danger',
        icon: 'bi-x-circle-fill',
        dotColor: '#b42318',
    },
});

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

export const PREDICTED_DIFFICULTIES = Object.freeze({
    EASY: 'easy',
    MEDIUM: 'medium',
    HARD: 'hard',
    NOT_PREDICTED: 'not_predicted',
});

export const PREDICTED_DIFFICULTY_OPTIONS = Object.freeze([
    { value: '', label: 'All Difficulties' },
    { value: PREDICTED_DIFFICULTIES.EASY, label: 'Easy' },
    { value: PREDICTED_DIFFICULTIES.MEDIUM, label: 'Medium' },
    { value: PREDICTED_DIFFICULTIES.HARD, label: 'Hard' },
    { value: PREDICTED_DIFFICULTIES.NOT_PREDICTED, label: 'Not predicted' },
]);
