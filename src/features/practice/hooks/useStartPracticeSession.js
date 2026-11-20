import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Mutation hook to start a practice session from selected question IDs.
 *
 * @param {string} courseId
 * @param {object} [options]
 */
export function useStartPracticeSession(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => practiceService.startSession(courseId, payload),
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
                'Could not start practice session. Please verify selected questions.'
            );
            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useStartPracticeSession;
