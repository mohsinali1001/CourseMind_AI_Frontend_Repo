import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { studyPlanService } from '../services/studyPlan.service';
import { studyPlanKeys } from './studyPlanKeys';
import { getErrorMessage } from '@/utils/getErrorMessage';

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
            let message = 'Failed to generate study plan.';

            if (status === 400) {
                message = getErrorMessage(
                    err,
                    'Please set an exam date in the future before generating a study plan.'
                );
            } else if (status === 503) {
                message =
                    'AI generation timed out or service is temporarily busy. Please try again.';
            } else {
                message = getErrorMessage(err, message);
            }

            toast.error(message);
            options.onError?.(err, variables, context);
        },
    });
}

export default useGenerateStudyPlan;
