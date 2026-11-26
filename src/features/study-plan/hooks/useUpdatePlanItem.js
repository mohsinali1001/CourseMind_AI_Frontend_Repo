import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { studyPlanService } from '../services/studyPlan.service';
import { studyPlanKeys } from './studyPlanKeys';
import { PLAN_ITEM_STATUS } from '../constants';
import { getAiErrorMessage } from '@/utils/aiErrors';

const STATUS_SUCCESS_MESSAGES = Object.freeze({
    [PLAN_ITEM_STATUS.DONE]: 'Task marked done.',
    [PLAN_ITEM_STATUS.SKIPPED]: 'Task skipped.',
    [PLAN_ITEM_STATUS.RESCHEDULED]: 'Task rescheduled.',
    [PLAN_ITEM_STATUS.PENDING]: 'Task restored to pending.',
});

/**
 * useUpdatePlanItem - Mutation hook to update a study plan item's status or planned_date.
 * @param {string} courseId
 * @param {object} [options]
 */
export function useUpdatePlanItem(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ itemId, status, planned_date }) =>
            studyPlanService.updatePlanItem(courseId, itemId, { status, planned_date }),
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({
                queryKey: studyPlanKeys.course(courseId),
            });
            queryClient.invalidateQueries({
                queryKey: studyPlanKeys.activity(courseId),
            });
            const message =
                STATUS_SUCCESS_MESSAGES[variables?.status] || 'Study task updated.';
            toast.success(message);
            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            const message = getAiErrorMessage(err);
            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useUpdatePlanItem;
