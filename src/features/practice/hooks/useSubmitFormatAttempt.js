import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { practiceService } from '../services/practice.service';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Mutation hook for submitting an attempt for a format-aware practice session question.
 * Supports objective formats (selected_option_id) and written formats (response_text).
 *
 * @param {string} courseId
 * @param {string} sessionId
 * @param {object} [options]
 */
export function useSubmitFormatAttempt(courseId, sessionId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) =>
            practiceService.submitFormatAttempt(courseId, sessionId, payload),
        onSuccess: (data, variables) => {
            // Invalidate Stage 5 Topic Insights
            queryClient.invalidateQueries({
                queryKey: ['topic-insights', courseId],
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

export default useSubmitFormatAttempt;
