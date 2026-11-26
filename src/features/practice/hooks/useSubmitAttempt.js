import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Mutation hook for submitting an attempt for a question in an active practice session.
 *
 * @param {string} courseId
 * @param {string} sessionId
 * @param {object} [options]
 */
export function useSubmitAttempt(courseId, sessionId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) =>
            practiceService.submitAttempt(courseId, sessionId, payload),
        onSuccess: (data, variables) => {
            // Invalidate Stage 5 Topic Insights & Stage 11B Attempt History/Mistakes
            queryClient.invalidateQueries({
                queryKey: ['topic-insights', courseId],
            });
            queryClient.invalidateQueries({
                queryKey: [...practiceKeys.course(courseId), 'attempts'],
            });
            queryClient.invalidateQueries({
                queryKey: [...practiceKeys.course(courseId), 'incorrect'],
            });

            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            const message = getErrorMessage(
                err,
                'Could not submit answer attempt. Please try again.'
            );
            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useSubmitAttempt;
