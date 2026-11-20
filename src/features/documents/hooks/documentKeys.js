/**
 * Query keys for the documents feature. Every key starts with the courseId so switching
 * courses never shows another course's data, and one invalidate clears the whole course.
 */
export const documentKeys = {
    all: ['documents'],
    course: (courseId) => ['documents', courseId],
    list: (courseId, filters) => ['documents', courseId, 'list', filters],
    stats: (courseId) => ['documents', courseId, 'stats'],
    count: (courseId) => ['documents', courseId, 'count'],
    ready: (courseId, type, status) => ['documents', courseId, 'ready', type ?? 'any', status],
};
