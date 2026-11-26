import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Mutation hook to start a past-paper practice session from reviewed question IDs.
 *
 * @param {string} courseId
 * @param {object} [options]
 */
export function useStartPastPaperSession(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => practiceService.startPastPaperSession(courseId, payload),
        onSuccess: (data, variables) => {
            queryClient.setQueryData(
                practiceKeys.session(courseId, data.session_id),
                data
            );
            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            const message = getErrorMessage(
                err,
                'Could not start past-paper practice session.'
            );
            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useStartPastPaperSession;
