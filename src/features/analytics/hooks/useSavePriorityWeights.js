import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Persists custom priority ranking weights (gated behind ENABLE_WEIGHT_EDITING).
 */
export function useSavePriorityWeights(courseId) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (weights) => priorityService.updatePriorityWeights(courseId, weights),
        onSuccess: (savedData) => {
            toast.success('Priority ranking weights saved');
            if (courseId) {
                if (savedData?.weights) {
                    queryClient.setQueryData(topicInsightsKeys.weights(courseId), (prev) =>
                        prev
                            ? {
                                  ...prev,
                                  weights: savedData.weights,
                                  total: savedData.total ?? prev.total,
                              }
                            : prev,
                    );
                }
                queryClient.invalidateQueries({ queryKey: topicInsightsKeys.weights(courseId) });
                queryClient.invalidateQueries({ queryKey: topicInsightsKeys.priority(courseId) });
                queryClient.invalidateQueries({ queryKey: topicInsightsKeys.course(courseId) });
            }
        },
        onError: (error) => {
            toast.error(getAiErrorMessage(error, 'Failed to save priority ranking weights.'));
        },
    });
}
