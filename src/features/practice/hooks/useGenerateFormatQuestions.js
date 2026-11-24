import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';
import { QUESTION_TYPE_LABELS, QUESTION_TYPES } from '../constants';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Mutation hook for generating format-aware practice questions (MCQ, True/False, Short Answer, Long Answer).
 *
 * @param {string} courseId
 * @param {object} [options]
 */
export function useGenerateFormatQuestions(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => {
            const isNonMcq = payload.question_type && payload.question_type !== QUESTION_TYPES.MCQ;
            if (isNonMcq) {
                return practiceService.generateFormatQuestions(courseId, payload);
            }
            return practiceService.generateQuestions(courseId, payload);
        },
        onSuccess: (data, variables) => {
            // Invalidate questions bank cache
            queryClient.invalidateQueries({
                queryKey: practiceKeys.course(courseId),
            });

            const formatLabel =
                QUESTION_TYPE_LABELS[variables?.question_type] ||
                QUESTION_TYPE_LABELS[data?.question_type] ||
                '';

            toast.success(
                `Generated ${data.generated_count || 'new'} ${formatLabel} question${
                    data.generated_count === 1 ? '' : 's'
                } in your bank!`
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

export default useGenerateFormatQuestions;
