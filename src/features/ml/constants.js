export const ML_TRAIN_TIMEOUT_MS = 90_000;

export const ML_MODEL_TYPES = Object.freeze({
    TOPIC_CLASSIFIER: 'topic_classifier',
    DIFFICULTY: 'difficulty',
    PERFORMANCE: 'performance',
    PATTERNS: 'patterns',
});

export const ML_MODEL_LABELS = Object.freeze({
    [ML_MODEL_TYPES.TOPIC_CLASSIFIER]: 'Topic Classifier',
    [ML_MODEL_TYPES.DIFFICULTY]: 'Difficulty Predictor',
    [ML_MODEL_TYPES.PERFORMANCE]: 'Performance Readiness',
    [ML_MODEL_TYPES.PATTERNS]: 'Learning Patterns',
});

export const DIFFICULTY_LEVELS = Object.freeze(['easy', 'medium', 'hard']);

export const DIFFICULTY_LABELS = Object.freeze({
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
});

export const DIFFICULTY_OPTIONS = Object.freeze([
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' },
]);

export const READINESS_BANDS = Object.freeze({
    high: {
        label: 'High Readiness',
        variant: 'success',
    },
    medium: {
        label: 'Moderate Readiness',
        variant: 'warning',
    },
    low: {
        label: 'Low Readiness',
        variant: 'danger',
    },
});

export const READINESS_TRENDS = Object.freeze({
    improving: {
        label: 'Improving',
        variant: 'success',
        icon: 'bi-arrow-up-right',
    },
    flat: {
        label: 'Steady',
        variant: 'neutral',
        icon: 'bi-dash',
    },
    declining: {
        label: 'Declining',
        variant: 'danger',
        icon: 'bi-arrow-down-right',
    },
    not_enough_data: {
        label: 'Not enough data',
        variant: 'neutral',
        icon: 'bi-clock-history',
    },
});

export const LEARNING_PATTERNS = Object.freeze({
    not_yet_assessed: {
        label: 'Not Yet Assessed',
        variant: 'neutral',
        action: 'Start a quick practice quiz on this topic to establish a baseline.',
    },
    weak_and_not_improving: {
        label: 'Needs Attention',
        variant: 'danger',
        action: 'Review lecture passages first, then practise foundational questions on this topic.',
    },
    weak_but_improving: {
        label: 'Gaining Ground',
        variant: 'warning',
        action: 'Keep practising — your recent accuracy is trending upward.',
    },
    strong_but_going_stale: {
        label: 'Needs Refresh',
        variant: 'warning',
        action: 'Take a short refresher quiz so this topic stays fresh before exams.',
    },
    strong_and_active: {
        label: 'Strong & Active',
        variant: 'success',
        action: 'Maintain your momentum with occasional mixed-topic practice drills.',
    },
    developing_and_improving: {
        label: 'Developing Steadily',
        variant: 'info',
        action: 'Continue building consistency with medium and hard questions.',
    },
    mixed_performance: {
        label: 'Mixed Performance',
        variant: 'secondary',
        action: 'Review your recent mistakes on this topic before starting a new session.',
    },
});

export const DEFAULT_LEARNING_PATTERN = Object.freeze({
    label: 'Learning Pattern',
    variant: 'neutral',
    action: 'Continue practising this topic to refine your study insights.',
});

export function getLearningPatternMeta(pattern) {
    if (!pattern) return DEFAULT_LEARNING_PATTERN;
    return LEARNING_PATTERNS[pattern] || DEFAULT_LEARNING_PATTERN;
}
