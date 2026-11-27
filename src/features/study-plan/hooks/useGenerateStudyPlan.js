import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { studyPlanService } from '../services/studyPlan.service';
import { studyPlanKeys } from './studyPlanKeys';
import { getAiErrorMessage } from '@/utils/aiErrors';

/**
 * useGenerateStudyPlan - Mutation hook to generate a goal-based study plan.
 * @param {string} courseId
 * @param {object} [options]
 */
export function useGenerateStudyPlan(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => studyPlanService.generatePlan(courseId),
        onSuccess: (data, variables) => {
            // Optimistically populate the active plan in React Query cache
            if (data?.plan) {
                queryClient.setQueryData(studyPlanKeys.current(courseId), data);
            }
            // Invalidate all study plan queries for this course (current plan + advisor)
            queryClient.invalidateQueries({
                queryKey: studyPlanKeys.course(courseId),
            });
            toast.success(
                `Created your study plan covering ${
                    data?.items?.length || 'all'
                } topics before the exam!`
            );
            options.onSuccess?.(data, variables);
        },
        onError: (err, variables, context) => {
            const status = err?.response?.status;
            const message =
                status === 400
                    ? getAiErrorMessage(err) ||
                      'Please set an exam date in the future before generating a study plan.'
                    : getAiErrorMessage(err) || 'Failed to generate study plan.';

            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useGenerateStudyPlan;
