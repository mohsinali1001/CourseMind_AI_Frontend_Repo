/**
 * Chat Query Key Factory
 * Scoped to courseId to prevent stale cross-course state.
 */
export const chatKeys = {
    all: ['chat'],
    course: (courseId) => [...chatKeys.all, 'course', courseId],
    sessions: (courseId) => [...chatKeys.course(courseId), 'sessions'],
    sessionDetail: (courseId, sessionId) => [...chatKeys.sessions(courseId), 'detail', sessionId],
    session: (courseId, sessionId) => [...chatKeys.course(courseId), 'session', sessionId],
};

export default chatKeys;
