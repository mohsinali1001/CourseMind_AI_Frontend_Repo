import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { syllabusService } from '../services/syllabus.service';
import { syllabusKeys } from './syllabusKeys';
import { getErrorMessage, getErrorStatus } from '@/utils/getErrorMessage';

/** Add a prerequisite edge: topic_id REQUIRES prerequisite_topic_id. */
export function useAddPrerequisite(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => syllabusService.addPrerequisite(courseId, payload),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: syllabusKeys.prerequisites(courseId) });
            toast.success('Prerequisite added.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            const status = getErrorStatus(error);
            const message =
                status === 409
                    ? 'That prerequisite relationship already exists.'
                    : getErrorMessage(error, 'Could not add prerequisite.');
            toast.error(message);
            options.onError?.(error, variables, context);
        },
    });
}

/** Remove a prerequisite edge by its edge ID. */
export function useRemovePrerequisite(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (edgeId) => syllabusService.removePrerequisite(edgeId),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: syllabusKeys.prerequisites(courseId) });
            toast.success('Prerequisite removed.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            if (getErrorStatus(error) === 404) {
                queryClient.invalidateQueries({ queryKey: syllabusKeys.prerequisites(courseId) });
            }
            toast.error(getErrorMessage(error, 'Could not remove prerequisite.'));
            options.onError?.(error, variables, context);
        },
    });
}
