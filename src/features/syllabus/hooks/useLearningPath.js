import { useQuery } from '@tanstack/react-query';
import { learningPathService } from '../services/learningPath.service';

/**
 * syllabusLearningKeys - Query key factory for learning paths and subtrees.
 */
export const syllabusLearningKeys = {
    all: ['syllabus-learning'],
    prerequisites: (courseId, topicId) => [
        'syllabus-learning',
        courseId,
        'prerequisites',
        topicId,
    ],
    subtree: (courseId, topicId) => [
        'syllabus-learning',
        courseId,
        'subtree',
        topicId,
    ],
};

/**
 * usePrerequisitePath - Query hook for BFS prerequisite sequence to a target topic.
 */
export function usePrerequisitePath(courseId, topicId, { enabled = true } = {}) {
    return useQuery({
        queryKey: syllabusLearningKeys.prerequisites(courseId, topicId),
        queryFn: () => learningPathService.getPrerequisitePath(courseId, topicId),
        enabled: Boolean(courseId) && Boolean(topicId) && enabled,
        staleTime: 60_000,
    });
}

/**
 * useSyllabusSubtree - Query hook for DFS descendant topic subtree.
 */
export function useSyllabusSubtree(courseId, topicId, { enabled = true } = {}) {
    return useQuery({
        queryKey: syllabusLearningKeys.subtree(courseId, topicId),
        queryFn: () => learningPathService.getSyllabusSubtree(courseId, topicId),
        enabled: Boolean(courseId) && Boolean(topicId) && enabled,
        staleTime: 60_000,
    });
}
