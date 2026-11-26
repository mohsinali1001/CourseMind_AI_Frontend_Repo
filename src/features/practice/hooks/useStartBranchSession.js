import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Mutation hook to start a Depth-First Search (DFS) branch practice session.
 *
 * @param {string} courseId
 * @param {object} [options]
 */
export function useStartBranchSession(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ topicId, ...payload }) =>
            practiceService.startBranchSession(courseId, topicId, payload),
        onSuccess: (data, variables) => {
            queryClient.setQueryData(
                practiceKeys.session(courseId, data.session_id),
                data
            );
            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            if (!options.suppressErrorToast) {
                const message = getErrorMessage(
                    err,
                    'Could not start branch practice session.'
                );
                toast.error(message);
            }
            options.onError?.(err, variables, context);
        },
    });
}

export default useStartBranchSession;
