import { useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { mlKeys } from '@/features/ml/hooks/mlKeys';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { adminService } from '../services/admin.service';

const MODEL_META = {
    performance: {
        fallbackLabel: 'Pooled Performance Model',
        errorFallback: 'Failed to train pooled performance model.',
        getStatusKey: () => mlKeys.performanceStatus(),
        train: (payload) => adminService.trainPerformanceModel(payload),
    },
    patterns: {
        fallbackLabel: 'Learning-Pattern Model',
        errorFallback: 'Failed to train learning-pattern model.',
        getStatusKey: () => mlKeys.patternsStatus(),
        train: (payload) => adminService.trainPatternsModel(payload),
    },
};

/**
 * Retrains a global admin-managed ML model ('performance' | 'patterns'),
 * invalidates its TanStack Query status cache, and surfaces mounted-safe toast feedback.
 */
export function useTrainGlobalModel(modelType) {
    const queryClient = useQueryClient();
    const isMountedRef = useRef(true);
    const meta = MODEL_META[modelType] || MODEL_META.performance;

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const mutation = useMutation({
        mutationFn: (payload = {}) => {
            const requestBody = payload?.force !== undefined ? { force: Boolean(payload.force) } : {};
            return meta.train(requestBody);
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: meta.getStatusKey() });

            if (!isMountedRef.current) return;

            const selectedModel = data?.active_model ?? data;
            const algoLabel =
                selectedModel?.algorithm_label ||
                selectedModel?.algorithm ||
                data?.algorithm_label ||
                data?.algorithm ||
                meta.fallbackLabel;
            const score =
                selectedModel?.selection_score ??
                selectedModel?.metrics?.selection_score ??
                selectedModel?.metrics?.silhouette_score ??
                data?.selection_score;

            const scoreText =
                typeof score === 'number' && Number.isFinite(score)
                    ? ` (score ${score.toFixed(3)})`
                    : '';
            const activationNote =
                data?.activated === false ? ' · Candidate did not replace active model' : '';

            toast.success(`Trained ${algoLabel}${scoreText}${activationNote}`);
        },
        onError: (error) => {
            if (!isMountedRef.current) return;
            toast.error(getAiErrorMessage(error, meta.errorFallback, { context: 'ml' }));
        },
    });

    const errorMessage = mutation.isError
        ? getAiErrorMessage(mutation.error, meta.errorFallback, { context: 'ml' })
        : null;

    return {
        ...mutation,
        errorMessage,
    };
}

export default useTrainGlobalModel;
