import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { quizDuelService } from '../services/quizDuel.service';
import { getAiErrorMessage } from '@/utils/aiErrors';

/**
 * useSubmitQuizDuelAnswer - Mutation hook to answer a question and execute player & Minimax AI moves.
 * @param {string} courseId
 * @param {object} [options]
 */
export function useSubmitQuizDuelAnswer(courseId, options = {}) {
    return useMutation({
        mutationFn: (payload) => quizDuelService.submitAnswer(courseId, payload),
        onSuccess: (data, variables) => {
            if (data.is_correct) {
                toast.success('Correct answer! Square claimed.');
            } else {
                toast.error('Incorrect answer. Square remains open.');
            }
            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            const status = err?.response?.status;
            const message =
                status === 400
                    ? getAiErrorMessage(err) || 'Invalid move or question expired.'
                    : getAiErrorMessage(err) || 'Could not submit your move. Please try again.';

            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useSubmitQuizDuelAnswer;
