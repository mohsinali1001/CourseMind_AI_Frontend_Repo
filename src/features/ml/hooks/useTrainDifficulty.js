import { useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { mlService } from '../services/ml.service';
import { mlKeys } from './mlKeys';

/**
 * Triggers Difficulty Predictor training for a course, invalidates ML caches,
 * and surfaces friendly success/error feedback safely across unmounts.
 */
export function useTrainDifficulty(courseId) {
  const queryClient = useQueryClient();
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const mutation = useMutation({
    mutationFn: (payload = {}) => {
      const requestBody = payload?.force !== undefined ? { force: Boolean(payload.force) } : {};
      return mlService.trainDifficultyModel(courseId, requestBody);
    },
    onSuccess: (data) => {
      if (courseId) {
        queryClient.invalidateQueries({ queryKey: mlKeys.difficultyStatus(courseId) });
        queryClient.invalidateQueries({ queryKey: mlKeys.course(courseId) });
      }

      if (!isMountedRef.current) return;

      const selectedModel = data?.active_model ?? data;
      const algoLabel =
        selectedModel?.algorithm_label ||
        selectedModel?.algorithm ||
        data?.algorithm_label ||
        data?.algorithm ||
        'Difficulty Predictor';
      const score =
        selectedModel?.selection_score ??
        selectedModel?.metrics?.selection_score ??
        data?.selection_score;

      const scoreText =
        typeof score === 'number' && Number.isFinite(score)
          ? ` (score ${score.toFixed(3)})`
          : '';
      toast.success(`Trained ${algoLabel}${scoreText}`);
    },
    onError: (error) => {
      if (!isMountedRef.current) return;
      toast.error(getAiErrorMessage(error, 'Failed to train difficulty predictor.', { context: 'ml' }));
    },
  });

  const errorMessage = mutation.isError
    ? getAiErrorMessage(mutation.error, 'Failed to train difficulty predictor.', { context: 'ml' })
    : null;

  return {
    ...mutation,
    errorMessage,
  };
}

export default useTrainDifficulty;
