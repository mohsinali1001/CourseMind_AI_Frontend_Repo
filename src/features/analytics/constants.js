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

export const INSIGHTS_VIEWS = Object.freeze({
    OVERVIEW: 'overview',
    PRIORITY: 'priority',
    PAPER_INSIGHTS: 'paper-insights',
    COVERAGE: 'coverage',
    GAPS: 'gaps',
    KNOWLEDGE_MAP: 'knowledge-map',
    WEIGHTS: 'weights',
    READINESS: 'readiness',
    PATTERNS: 'patterns',
    MODELS: 'models',
});

export const INSIGHTS_TAB_GROUPS = Object.freeze([
    {
        id: 'analytics',
        label: 'Analytics',
        isMlGroup: false,
        tabs: [
            { id: INSIGHTS_VIEWS.OVERVIEW, label: 'Overview', icon: 'bi-bar-chart-line' },
            { id: INSIGHTS_VIEWS.PRIORITY, label: 'Priority Ranking', icon: 'bi-sort-numeric-down' },
            { id: INSIGHTS_VIEWS.PAPER_INSIGHTS, label: 'Paper Insights', icon: 'bi-journal-check' },
            { id: INSIGHTS_VIEWS.COVERAGE, label: 'Coverage', icon: 'bi-layers' },
            { id: INSIGHTS_VIEWS.GAPS, label: 'Gaps', icon: 'bi-exclamation-diamond' },
            { id: INSIGHTS_VIEWS.KNOWLEDGE_MAP, label: 'Knowledge Map', icon: 'bi-diagram-3' },
            { id: INSIGHTS_VIEWS.WEIGHTS, label: 'Priority Weights', icon: 'bi-sliders' },
        ],
    },
    {
        id: 'ml',
        label: 'ML Insights',
        isMlGroup: true,
        tabs: [
            { id: INSIGHTS_VIEWS.READINESS, label: 'Readiness', icon: 'bi-speedometer2' },
            { id: INSIGHTS_VIEWS.PATTERNS, label: 'Patterns', icon: 'bi-bezier2' },
            { id: INSIGHTS_VIEWS.MODELS, label: 'AI Models', icon: 'bi-cpu' },
        ],
    },
]);

export const ENABLE_WEIGHT_EDITING = true;

export const DEFAULT_PRIORITY_WEIGHTS = Object.freeze({
    frequency: 0.4,
    marks: 0.25,
    syllabus_weight: 0.2,
    mastery: 0.15,
});

export const PRIORITY_LEVELS = Object.freeze({
    HIGH: 'high',
    MEDIUM: 'medium',
    LOW: 'low',
});

export const COVERAGE_LEVELS = Object.freeze({
    NO_MATERIAL: 'no_material',
    THIN: 'thin',
    ENOUGH: 'enough',
});

export const GAP_SEVERITY_ORDER = Object.freeze({
    critical: 0,
    high: 1,
    medium: 2,
    moderate: 2,
    low: 3,
});

export const GAP_SEVERITY_WEIGHT = GAP_SEVERITY_ORDER;

export const GAP_TYPE_META = Object.freeze({
    no_material: { label: 'No Material', tone: 'critical' },
    often_examined_but_weak: { label: 'Often Examined But Weak', tone: 'critical' },
    thin_material: { label: 'Thin Material', tone: 'high' },
    material_but_no_practice: { label: 'Material Without Practice', tone: 'medium' },
    never_assessed: { label: 'Never Assessed', tone: 'low' },
});

export function formatUnknownGapType(gapType) {
    if (!gapType) {
        return { label: 'Curriculum Notice', tone: 'neutral' };
    }
    if (GAP_TYPE_META[gapType]) {
        return GAP_TYPE_META[gapType];
    }
    const label = String(gapType)
        .replace(/[_-]+/g, ' ')
        .trim()
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
    return { label: label || 'Curriculum Notice', tone: 'neutral' };
}
