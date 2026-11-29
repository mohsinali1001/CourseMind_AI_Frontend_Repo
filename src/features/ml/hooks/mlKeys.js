/**
 * TanStack Query key factory for course-scoped, global, and admin ML queries.
 */
export const mlKeys = {
    all: ['ml'],
    course: (courseId) => [...mlKeys.all, courseId],
    topicClassifierStatus: (courseId) => [...mlKeys.all, courseId, 'topic-classifier-status'],
    difficultyStatus: (courseId) => [...mlKeys.all, courseId, 'difficulty-status'],
    readiness: (courseId, difficulty = 'medium') => [
        ...mlKeys.all,
        courseId,
        'readiness',
        difficulty,
    ],
    learningPatterns: (courseId) => [...mlKeys.all, courseId, 'learning-patterns'],
    patternsStatus: () => [...mlKeys.all, 'patterns-status'],
    performanceStatus: () => [...mlKeys.all, 'admin', 'performance-status'],
};

export default mlKeys;
