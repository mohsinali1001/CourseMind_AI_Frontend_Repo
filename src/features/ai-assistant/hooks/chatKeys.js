/**
 * Chat Query Key Factory
 * Scoped to courseId to prevent stale cross-course state.
 */
export const chatKeys = {
    all: ['chat'],
    course: (courseId) => [...chatKeys.all, 'course', courseId],
    session: (courseId, sessionId) => [...chatKeys.course(courseId), 'session', sessionId],
};

export default chatKeys;
