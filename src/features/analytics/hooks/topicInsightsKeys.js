/**
 * React Query key factory for topic insights & stats.
 */
export const topicInsightsKeys = {
    all: ['topic-insights'],
    course: (courseId) => ['topic-insights', courseId],
};

export default topicInsightsKeys;
