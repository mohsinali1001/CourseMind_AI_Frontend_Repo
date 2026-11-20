import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { syllabusService } from '../services/syllabus.service';
import { syllabusKeys } from './syllabusKeys';
import { getErrorMessage } from '@/utils/getErrorMessage';

/** Create a new topic under a course. */
export function useCreateTopic(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => syllabusService.createTopic(courseId, payload),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: syllabusKeys.topics(courseId) });
            toast.success('Topic created.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            toast.error(getErrorMessage(error, 'Could not create topic.'));
            options.onError?.(error, variables, context);
        },
    });
}

/** Update an existing topic. */
export function useUpdateTopic(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, changes }) => syllabusService.updateTopic(id, changes),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: syllabusKeys.topics(courseId) });
            toast.success('Topic updated.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            toast.error(getErrorMessage(error, 'Could not update topic.'));
            options.onError?.(error, variables, context);
        },
    });
}

/** Delete a topic. Children become top-level automatically. */
export function useDeleteTopic(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => syllabusService.deleteTopic(id),
        onSuccess: (data, variables, context) => {
            // Invalidate both topics and prerequisites because deletion removes edges too.
            queryClient.invalidateQueries({ queryKey: syllabusKeys.topics(courseId) });
            queryClient.invalidateQueries({ queryKey: syllabusKeys.prerequisites(courseId) });
            toast.success('Topic deleted.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            toast.error(getErrorMessage(error, 'Could not delete topic.'));
            options.onError?.(error, variables, context);
        },
    });
}

/**
 * Toggle the reviewed flag for a single topic.
 * Shows an error if the toggle fails but does NOT close the UI.
 */
export function useToggleReviewed(courseId) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, reviewed }) => syllabusService.updateTopic(id, { reviewed }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: syllabusKeys.topics(courseId) });
        },
        onError: (error) => {
            toast.error(getErrorMessage(error, 'Could not update review status.'));
        },
    });
}

/**
 * Move a topic up or down within its sibling group.
 * Swaps position values and PATCHes both affected topics.
 * On any failure, refetches to restore the server's true order.
 */
export function useReorderTopic(courseId) {
    const queryClient = useQueryClient();

    return useMutation({
        /**
         * @param {{ topicId: string, newPosition: number, siblingId: string, siblingPosition: number }} vars
         */
        mutationFn: async ({ topicId, newPosition, siblingId, siblingPosition }) => {
            await Promise.all([
                syllabusService.updateTopic(topicId, { position: newPosition }),
                syllabusService.updateTopic(siblingId, { position: siblingPosition }),
            ]);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: syllabusKeys.topics(courseId) });
        },
        onError: (error) => {
            // Restore the server's actual order on failure.
            queryClient.invalidateQueries({ queryKey: syllabusKeys.topics(courseId) });
            toast.error(getErrorMessage(error, 'Could not reorder topics.'));
        },
    });
}
