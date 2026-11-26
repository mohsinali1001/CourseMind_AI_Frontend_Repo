import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { studyPlanService } from '../services/studyPlan.service';
import { studyPlanKeys } from './studyPlanKeys';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * useCompletePlanItem - Mutation hook to mark a study plan item complete.
 * @param {string} courseId
 * @param {object} [options]
 */
export function useCompletePlanItem(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (itemId) => studyPlanService.completePlanItem(courseId, itemId),
        onSuccess: (data, variables) => {
            // Optimistically update the completed item state in cache
            queryClient.setQueryData(studyPlanKeys.current(courseId), (old) => {
                if (!old?.items) return old;
                return {
                    ...old,
                    items: old.items.map((item) =>
                        item.id === variables
                            ? { ...item, is_done: true, done_at: new Date().toISOString() }
                            : item
                    ),
                };
            });
            queryClient.invalidateQueries({
                queryKey: studyPlanKeys.current(courseId),
            });
            queryClient.invalidateQueries({
                queryKey: studyPlanKeys.activity(courseId),
            });
            toast.success('Topic marked complete in your study schedule!');
            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            const message = getErrorMessage(
                err,
                'Could not complete study plan item. Please try again.'
            );
            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useCompletePlanItem;
