import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { pastPaperService } from '../services/pastPaperService';
import { pastPaperKeys } from './pastPaperKeys';
import { getErrorMessage, getErrorStatus } from '@/utils/getErrorMessage';

/**
 * Create a new question.
 */
export function useCreatePastPaper(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => pastPaperService.create(courseId, payload),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: pastPaperKeys.course(courseId) });
            toast.success('Question added.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            toast.error(getErrorMessage(error, 'Could not add question.'));
            options.onError?.(error, variables, context);
        },
    });
}

/**
 * Update an existing question.
 */
export function useUpdatePastPaper(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, changes }) => pastPaperService.update(id, changes),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: pastPaperKeys.course(courseId) });
            toast.success('Question updated.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            toast.error(getErrorMessage(error, 'Could not update question.'));
            options.onError?.(error, variables, context);
        },
    });
}

/**
 * Delete a question.
 */
export function useDeletePastPaper(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => pastPaperService.remove(id),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: pastPaperKeys.course(courseId) });
            toast.success('Question deleted.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            toast.error(getErrorMessage(error, 'Could not delete question.'));
            options.onError?.(error, variables, context);
        },
    });
}

/**
 * Quick action to update review status (pending, reviewed, rejected) inline.
 */
export function useReviewPastPaper(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, review_status }) => pastPaperService.update(id, { review_status }),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: pastPaperKeys.course(courseId) });
            const label =
                variables.review_status === 'reviewed'
                    ? 'Question marked as reviewed.'
                    : variables.review_status === 'rejected'
                    ? 'Question rejected.'
                    : 'Question set to pending.';
            toast.success(label);
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            toast.error(getErrorMessage(error, 'Could not update review status.'));
            options.onError?.(error, variables, context);
        },
    });
}

/**
 * Map a syllabus topic to a past paper question.
 */
export function useMapQuestionTopic(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ questionId, topicId }) => pastPaperService.mapTopic(questionId, topicId),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: pastPaperKeys.course(courseId) });
            toast.success('Topic mapped.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            const status = getErrorStatus(error);
            const msg =
                status === 409
                    ? 'This topic is already mapped to the question.'
                    : getErrorMessage(error, 'Could not map topic.');
            toast.error(msg);
            options.onError?.(error, variables, context);
        },
    });
}

/**
 * Unmap a syllabus topic from a past paper question.
 */
export function useUnmapQuestionTopic(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ questionId, topicId }) => pastPaperService.unmapTopic(questionId, topicId),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: pastPaperKeys.course(courseId) });
            toast.success('Topic unmapped.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            toast.error(getErrorMessage(error, 'Could not remove topic mapping.'));
            options.onError?.(error, variables, context);
        },
    });
}
