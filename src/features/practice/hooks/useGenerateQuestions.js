import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Mutation hook for generating new practice MCQs from a document and topic.
 *
 * @param {string} courseId
 * @param {object} [options]
 */
export function useGenerateQuestions(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => practiceService.generateQuestions(courseId, payload),
        onSuccess: (data, variables) => {
            // Invalidate questions bank cache
            queryClient.invalidateQueries({
                queryKey: practiceKeys.course(courseId),
            });

            toast.success(
                `Generated ${data.generated_count || 'new'} question${
                    data.generated_count === 1 ? '' : 's'
                } in your question bank!`
            );

            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            const status = err?.response?.status;
            let message = 'Failed to generate practice questions.';

            if (status === 503) {
                message =
                    'The AI service is temporarily unavailable or took longer than 60 seconds. Please check that your document has readable text and try again.';
            } else if (status === 400) {
                message = getErrorMessage(
                    err,
                    'Invalid generation parameters or document is not ready.'
                );
            } else {
                message = getErrorMessage(err, message);
            }

            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useGenerateQuestions;
