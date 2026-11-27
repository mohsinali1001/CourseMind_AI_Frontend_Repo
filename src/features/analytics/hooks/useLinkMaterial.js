import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { priorityService } from '../services/priority.service';
import { topicInsightsKeys } from './topicInsightsKeys';

/**
 * Links a lecture passage chunk to a syllabus topic (method: 'ai' | 'manual').
 */
export function useLinkMaterial(courseId, topicId) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ chunk_id, method = 'ai', similarity }) =>
            priorityService.linkTopicMaterial(courseId, topicId, {
                chunk_id,
                method,
                ...(method === 'ai' && similarity != null ? { similarity } : {}),
            }),
        onSuccess: () => {
            toast.success('Material linked to topic');
            if (courseId) {
                queryClient.invalidateQueries({ queryKey: topicInsightsKeys.coverage(courseId) });
                queryClient.invalidateQueries({ queryKey: topicInsightsKeys.gaps(courseId) });
                queryClient.invalidateQueries({ queryKey: topicInsightsKeys.priority(courseId) });
                queryClient.invalidateQueries({ queryKey: topicInsightsKeys.course(courseId) });
            }
        },
        onError: (error) => {
            toast.error(getAiErrorMessage(error, 'Failed to link material to topic.'));
        },
    });
}
