import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { practiceService } from '../services/practice.service';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Mutation hook to submit a written answer for a past-paper question.
 *
 * @param {string} courseId
 * @param {string} sessionId
 * @param {object} [options]
 */
export function useSubmitPastPaperAttempt(courseId, sessionId, options = {}) {
    return useMutation({
        mutationFn: (payload) =>
            practiceService.submitPastPaperAttempt(courseId, sessionId, payload),
        onSuccess: (data, variables) => {
            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            const message = getErrorMessage(
                err,
                'Could not save your written answer. Please try again.'
            );
            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useSubmitPastPaperAttempt;
