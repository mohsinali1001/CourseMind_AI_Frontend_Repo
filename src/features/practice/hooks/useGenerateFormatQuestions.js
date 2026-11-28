import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';
import { QUESTION_TYPE_LABELS, QUESTION_TYPES } from '../constants';
import { getAiErrorMessage } from '@/utils/aiErrors';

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
    // The legacy MCQ endpoint is strict and rejects question_type
    const { question_type, ...legacyPayload } = payload;
    return practiceService.generateQuestions(courseId, {
        ...legacyPayload,
        idempotency_key: crypto.randomUUID(),
    });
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
            const message =
                status === 400
                    ? getAiErrorMessage(err) ||
                      'Invalid generation parameters or document is not ready.'
                    : getAiErrorMessage(err) || 'Failed to generate practice questions.';

            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useGenerateFormatQuestions;
