/**
 * React Query key factory for topic insights, priority ranking, evidence, and paper insights.
 */
export const topicInsightsKeys = {
    all: ['topic-insights'],
    course: (courseId) => ['topic-insights', courseId],
    priority: (courseId) => [...topicInsightsKeys.all, 'priority', courseId],
    evidence: (courseId, topicId) => [...topicInsightsKeys.all, 'evidence', courseId, topicId],
    paperInsights: (courseId) => [...topicInsightsKeys.all, 'paper-insights', courseId],
    coverage: (courseId) => [...topicInsightsKeys.all, 'coverage', courseId],
    gaps: (courseId) => [...topicInsightsKeys.all, 'gaps', courseId],
    materialSuggestions: (courseId, topicId, limit = 20) => [
        ...topicInsightsKeys.all,
        'material-suggestions',
        courseId,
        topicId,
        limit,
    ],
};

export default topicInsightsKeys;
