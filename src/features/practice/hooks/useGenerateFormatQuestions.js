import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';
import { QUESTION_TYPE_LABELS, QUESTION_TYPES } from '../constants';
import { getAiErrorMessage } from '@/utils/aiErrors';

function getPayloadSignature(payload) {
    return JSON.stringify({
        topic_id: payload?.topic_id || '',
        document_id: payload?.document_id || '',
        question_type: payload?.question_type || QUESTION_TYPES.MCQ,
        number_of_questions: Number(payload?.number_of_questions) || 5,
        difficulty: payload?.difficulty || 'medium',
    });
}

function isRetryableTimeoutOrInflight(err) {
    const status = err?.response?.status;
    if (!err?.response) return true;
    if (err?.code === 'ECONNABORTED') return true;
    if (typeof err?.message === 'string' && err.message.toLowerCase().includes('timeout')) {
        return true;
    }
    return status === 409 || status === 503 || status === 504;
}

/**
 * Mutation hook for generating format-aware practice questions (MCQ, True/False, Short Answer, Long Answer).
 *
 * @param {string} courseId
 * @param {object} [options]
 */
export function useGenerateFormatQuestions(courseId, options = {}) {
    const queryClient = useQueryClient();
    const pendingKeyRef = useRef({ signature: null, key: null });

    return useMutation({
        mutationFn: (payload) => {
            const signature = getPayloadSignature(payload);
            let idempotencyKey = payload.idempotency_key;

            if (!idempotencyKey) {
                if (
                    pendingKeyRef.current.signature === signature &&
                    pendingKeyRef.current.key
                ) {
                    idempotencyKey = pendingKeyRef.current.key;
                } else {
                    idempotencyKey = crypto.randomUUID();
                    pendingKeyRef.current = { signature, key: idempotencyKey };
                }
            }

            const isNonMcq =
                payload.question_type &&
                payload.question_type !== QUESTION_TYPES.MCQ;
            if (isNonMcq) {
                return practiceService.generateFormatQuestions(courseId, {
                    ...payload,
                    idempotency_key: idempotencyKey,
                });
            }

            // The legacy MCQ endpoint is strict and rejects question_type
            const { question_type: _questionType, ...legacyPayload } = payload;
            return practiceService.generateQuestions(courseId, {
                ...legacyPayload,
                idempotency_key: idempotencyKey,
            });
        },
        onSuccess: (data, variables) => {
            pendingKeyRef.current = { signature: null, key: null };

            // Invalidate questions bank cache
            queryClient.invalidateQueries({
                queryKey: practiceKeys.course(courseId),
            });

            const formatLabel =
                QUESTION_TYPE_LABELS[variables?.question_type] ||
                QUESTION_TYPE_LABELS[data?.question_type] ||
                '';
            const typeSegment = formatLabel ? ` ${formatLabel}` : '';
            const generatedCount =
                data?.generated_count ?? data?.question_ids?.length ?? 0;
            const requestedCount = data?.requested_count;

            const message =
                requestedCount != null
                    ? `Generated ${generatedCount} of ${requestedCount}${typeSegment} question${
                          requestedCount === 1 ? '' : 's'
                      } in your bank!`
                    : `Generated ${generatedCount || 'new'}${typeSegment} question${
                          generatedCount === 1 ? '' : 's'
                      } in your bank!`;

            toast.success(message);

            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            if (!isRetryableTimeoutOrInflight(err)) {
                pendingKeyRef.current = { signature: null, key: null };
            }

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
