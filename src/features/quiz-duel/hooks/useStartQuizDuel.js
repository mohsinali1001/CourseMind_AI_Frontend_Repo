import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { quizDuelService } from '../services/quizDuel.service';
import { quizDuelKeys } from './quizDuelKeys';
import { getAiErrorMessage } from '@/utils/aiErrors';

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
            const message =
                status === 400
                    ? getAiErrorMessage(err) ||
                      'No active questions available for this topic. Please generate MCQs in Practice first.'
                    : getAiErrorMessage(err) || 'Failed to start Quiz Duel.';

            toast.error(message, { duration: 6000 });
            options.onError?.(err, variables, context);
        },
    });
}

export default useStartQuizDuel;
