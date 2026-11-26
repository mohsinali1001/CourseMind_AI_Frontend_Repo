/**
 * Practice Query Key Factory
 * Course-scoped to guarantee cache isolation.
 */
export const practiceKeys = {
    all: ['practice'],
    course: (courseId) => [...practiceKeys.all, 'course', courseId],
    questions: (courseId, topicId = 'all') => [
        ...practiceKeys.course(courseId),
        'questions',
        topicId || 'all',
    ],
    pastPaperQuestions: (courseId, topicId = 'all') => [
        ...practiceKeys.course(courseId),
        'past-paper-questions',
        topicId || 'all',
    ],
    session: (courseId, sessionId) => [
        ...practiceKeys.course(courseId),
        'session',
        sessionId,
    ],
    report: (courseId, sessionId) => [
        ...practiceKeys.course(courseId),
        'report',
        sessionId,
    ],
};

export default practiceKeys;
