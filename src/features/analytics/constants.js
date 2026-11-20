export const PERFORMANCE_LABELS = Object.freeze({
    STRONG: 'Strong',
    DEVELOPING: 'Developing',
    WEAK: 'Weak',
    NOT_ASSESSED: 'Not Yet Assessed',
});

export const PERFORMANCE_CONFIG = Object.freeze({
    [PERFORMANCE_LABELS.STRONG]: {
        label: 'Strong',
        variant: 'success',
        icon: 'bi-check-circle-fill',
        description: '>= 80% accuracy in practice questions',
    },
    [PERFORMANCE_LABELS.DEVELOPING]: {
        label: 'Developing',
        variant: 'warning',
        icon: 'bi-arrow-up-right-circle-fill',
        description: '50% - 79% accuracy in practice questions',
    },
    [PERFORMANCE_LABELS.WEAK]: {
        label: 'Weak',
        variant: 'danger',
        icon: 'bi-exclamation-circle-fill',
        description: '< 50% accuracy; prioritised for revision',
    },
    [PERFORMANCE_LABELS.NOT_ASSESSED]: {
        label: 'Not Yet Assessed',
        variant: 'neutral',
        icon: 'bi-dash-circle',
        description: 'No practice attempts recorded yet',
    },
});

export const SORT_FIELDS = Object.freeze({
    TREE: 'tree',
    FREQUENCY: 'frequency',
    WEAK_FIRST: 'weak_first',
    ACCURACY: 'accuracy',
    ATTEMPTS: 'attempts',
    RECENCY: 'recency',
    TITLE: 'title',
});

export const SORT_OPTIONS = Object.freeze([
    { value: 'tree', label: 'Syllabus Hierarchy (Default)', field: SORT_FIELDS.TREE, dir: 'asc' },
    { value: 'frequency_desc', label: 'Highest Exam Frequency', field: SORT_FIELDS.FREQUENCY, dir: 'desc' },
    { value: 'weak_first', label: 'Weakest Topics First', field: SORT_FIELDS.WEAK_FIRST, dir: 'desc' },
    { value: 'accuracy_asc', label: 'Lowest Accuracy (Needs Work)', field: SORT_FIELDS.ACCURACY, dir: 'asc' },
    { value: 'accuracy_desc', label: 'Highest Accuracy', field: SORT_FIELDS.ACCURACY, dir: 'desc' },
    { value: 'attempts_desc', label: 'Most Attempted', field: SORT_FIELDS.ATTEMPTS, dir: 'desc' },
    { value: 'attempts_asc', label: 'Least Attempted (Neglected)', field: SORT_FIELDS.ATTEMPTS, dir: 'asc' },
    { value: 'recency_desc', label: 'Least Recently Practised', field: SORT_FIELDS.RECENCY, dir: 'desc' },
    { value: 'title_asc', label: 'Topic Title (A-Z)', field: SORT_FIELDS.TITLE, dir: 'asc' },
]);
