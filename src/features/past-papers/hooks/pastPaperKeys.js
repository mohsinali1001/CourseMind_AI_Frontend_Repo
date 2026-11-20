/**
 * Query-key factory for the Past Papers feature.
 * Every key contains the courseId so switching courses never leaks stale data.
 */
export const pastPaperKeys = {
    all: ['past-papers'],
    course: (courseId) => ['past-papers', courseId],
    list: (courseId, filters) => ['past-papers', courseId, 'list', filters],
    stats: (courseId) => ['past-papers', courseId, 'stats'],
    detail: (courseId, id) => ['past-papers', courseId, 'detail', id],
};
