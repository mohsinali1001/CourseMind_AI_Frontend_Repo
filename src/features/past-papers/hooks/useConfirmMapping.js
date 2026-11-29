import { useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { topicInsightsKeys } from '@/features/analytics/hooks/topicInsightsKeys';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { pastPaperService } from '../services/pastPaperService';
import { pastPaperKeys } from './pastPaperKeys';

function markTopicConfirmed(question, targetQuestionId, targetTopicId) {
    if (!question || question.id !== targetQuestionId || !Array.isArray(question.topics)) {
        return question;
    }

    return {
        ...question,
        topics: question.topics.map((qt) =>
            qt.topic_id === targetTopicId
                ? { ...qt, mapping_method: 'manual', confidence: null }
                : qt
        ),
    };
}

/**
 * Confirms an ai_suggested question-topic mapping into a manual mapping
 * with optimistic cache updates and rollback on error.
 */
export function useConfirmMapping(courseId) {
    const queryClient = useQueryClient();
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    return useMutation({
        mutationFn: ({ questionId, topicId }) =>
            pastPaperService.confirmTopicMapping(questionId, topicId),
        onMutate: async ({ questionId, topicId }) => {
            if (!courseId) return {};

            await queryClient.cancelQueries({ queryKey: pastPaperKeys.course(courseId) });
            const snapshots = queryClient.getQueriesData({
                queryKey: pastPaperKeys.course(courseId),
            });

            queryClient.setQueriesData({ queryKey: pastPaperKeys.course(courseId) }, (old) => {
                if (!old || typeof old !== 'object') return old;
                if (Array.isArray(old.items)) {
                    return {
                        ...old,
                        items: old.items.map((q) => markTopicConfirmed(q, questionId, topicId)),
                    };
                }
                if (old.id === questionId && Array.isArray(old.topics)) {
                    return markTopicConfirmed(old, questionId, topicId);
                }
                return old;
            });

            return { snapshots };
        },
        onError: (error, _variables, context) => {
            if (Array.isArray(context?.snapshots)) {
                for (const [queryKey, data] of context.snapshots) {
                    queryClient.setQueryData(queryKey, data);
                }
            }
            if (isMountedRef.current) {
                toast.error(getAiErrorMessage(error, 'Could not confirm topic mapping.'));
            }
        },
        onSuccess: () => {
            if (isMountedRef.current) {
                toast.success('Topic mapping confirmed.');
            }
        },
        onSettled: () => {
            if (!courseId) return;
            queryClient.invalidateQueries({ queryKey: pastPaperKeys.course(courseId) });
            queryClient.invalidateQueries({ queryKey: topicInsightsKeys.course(courseId) });
            queryClient.invalidateQueries({ queryKey: topicInsightsKeys.priority(courseId) });
            queryClient.invalidateQueries({ queryKey: topicInsightsKeys.paperInsights(courseId) });
            queryClient.invalidateQueries({ queryKey: topicInsightsKeys.knowledgeMap(courseId) });
        },
    });
}

export default useConfirmMapping;
