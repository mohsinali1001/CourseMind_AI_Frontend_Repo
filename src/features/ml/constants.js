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
    weak_and_not_improving: {
        label: 'Weak & Not Improving',
        badgeLabel: 'Needs focus',
        tone: 'danger',
        variant: 'danger',
        actionLabel: 'Start targeted practice',
        actionTarget: 'practice',
        order: 1,
        action: 'Review lecture passages first, then practise foundational questions on this topic.',
    },
    weak_but_improving: {
        label: 'Weak but Improving',
        badgeLabel: 'Improving',
        tone: 'warning',
        variant: 'warning',
        actionLabel: 'Continue practice',
        actionTarget: 'practice',
        order: 2,
        action: 'Keep practising — your recent accuracy is trending upward.',
    },
    mixed_performance: {
        label: 'Mixed Performance',
        badgeLabel: 'Mixed results',
        tone: 'info',
        variant: 'secondary',
        actionLabel: 'Continue practice',
        actionTarget: 'practice',
        order: 3,
        action: 'Review your recent mistakes on this topic before starting a new session.',
    },
    strong_but_going_stale: {
        label: 'Strong but Going Stale',
        badgeLabel: 'Retention check',
        tone: 'warning',
        variant: 'warning',
        actionLabel: 'Quick revision session',
        actionTarget: 'practice',
        order: 4,
        action: 'Take a short refresher quiz so this topic stays fresh before exams.',
    },
    developing_and_improving: {
        label: 'Developing & Improving',
        badgeLabel: 'Gaining mastery',
        tone: 'primary',
        variant: 'info',
        actionLabel: 'Continue practice',
        actionTarget: 'practice',
        order: 5,
        action: 'Continue building consistency with medium and hard questions.',
    },
    strong_and_active: {
        label: 'Strong & Active',
        badgeLabel: 'Strong & active',
        tone: 'success',
        variant: 'success',
        actionLabel: 'Review in Syllabus',
        actionTarget: 'syllabus',
        order: 6,
        action: 'Maintain your momentum with occasional mixed-topic practice drills.',
    },
    not_yet_assessed: {
        label: 'Not Yet Assessed',
        badgeLabel: 'Not assessed',
        tone: 'neutral',
        variant: 'neutral',
        actionLabel: 'Practise this topic',
        actionTarget: 'practice',
        order: 99,
        action: 'Start a quick practice quiz on this topic to establish a baseline.',
    },
});

export const DEFAULT_LEARNING_PATTERN = Object.freeze({
    label: 'Learning Pattern',
    badgeLabel: 'Study pattern',
    tone: 'neutral',
    variant: 'neutral',
    actionLabel: 'Practise topic',
    actionTarget: 'practice',
    order: 50,
    action: 'Continue practising this topic to refine your study insights.',
});

export function getLearningPatternMeta(pattern) {
    if (!pattern) return DEFAULT_LEARNING_PATTERN;
    if (LEARNING_PATTERNS[pattern]) return LEARNING_PATTERNS[pattern];

    const formattedLabel = String(pattern)
        .replace(/[_-]+/g, ' ')
        .trim()
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

    return {
        ...DEFAULT_LEARNING_PATTERN,
        label: formattedLabel || DEFAULT_LEARNING_PATTERN.label,
    };
}
