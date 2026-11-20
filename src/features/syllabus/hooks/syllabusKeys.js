/**
 * Query-key factory for the syllabus feature.
 * Every key contains the courseId so switching courses never leaks stale data.
 */
export const syllabusKeys = {
    all: ['syllabus'],
    course: (courseId) => ['syllabus', courseId],
    topics: (courseId) => ['syllabus', courseId, 'topics'],
    prerequisites: (courseId) => ['syllabus', courseId, 'prerequisites'],
};
