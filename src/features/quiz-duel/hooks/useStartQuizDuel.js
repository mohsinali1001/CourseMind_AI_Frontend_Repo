import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { quizDuelService } from '../services/quizDuel.service';
import { quizDuelKeys } from './quizDuelKeys';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * useStartQuizDuel - Mutation hook to initialize a Quiz Duel against Minimax AI.
 * @param {string} courseId
 * @param {object} [options]
 */
export function useStartQuizDuel(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (topicId) => quizDuelService.startDuel(courseId, topicId),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({
                queryKey: quizDuelKeys.course(courseId),
            });
            toast.success('Quiz Duel started! Claim your first square.');
            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            const status = err?.response?.status;
            let message = 'Failed to start Quiz Duel.';

            if (status === 400) {
                message = getErrorMessage(
                    err,
                    'No active questions available for this topic. Please generate MCQs in Practice first.'
                );
            } else if (status === 503) {
                const serverMsg = err?.response?.data?.error?.message;
                message = serverMsg
                    ? `${serverMsg}. Please verify that the Python AI service is running and this topic has active 4-option MCQs generated in Practice.`
                    : 'Could not start duel: please verify that the Python AI service is running and this topic has active 4-option MCQs in Practice.';
            } else {
                message = getErrorMessage(err, message);
            }

            toast.error(message, { duration: 6000 });
            options.onError?.(err, variables, context);
        },
    });
}

export default useStartQuizDuel;
