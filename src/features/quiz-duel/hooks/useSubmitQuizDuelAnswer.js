import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { quizDuelService } from '../services/quizDuel.service';
import { getErrorMessage } from '@/utils/getErrorMessage';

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
            let message = 'Could not submit your move. Please try again.';

            if (status === 400) {
                message = getErrorMessage(err, 'Invalid move or question expired.');
            } else if (status === 503) {
                message = getErrorMessage(
                    err,
                    'AI Minimax engine is currently busy. Please retry your turn.'
                );
            } else {
                message = getErrorMessage(err, message);
            }

            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useSubmitQuizDuelAnswer;
