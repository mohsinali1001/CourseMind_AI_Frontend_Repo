import { useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { pastPaperKeys } from '@/features/past-papers/hooks/pastPaperKeys';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { mlService } from '../services/ml.service';
import { mlKeys } from './mlKeys';

/**
 * Predicts question difficulty via POST /courses/:courseId/ml/difficulty/predict,
 * invalidating past-paper and ML caches when predictions are saved.
 */
export function usePredictDifficulty(courseId) {
  const queryClient = useQueryClient();
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const mutation = useMutation({
    mutationFn: (payload = {}) => mlService.predictDifficulty(courseId, payload),
    onSuccess: (data, variables) => {
      const savedCount = typeof data?.saved_count === 'number' ? data.saved_count : 0;
      if ((variables?.save || savedCount > 0) && courseId) {
        queryClient.invalidateQueries({ queryKey: pastPaperKeys.course(courseId) });
        queryClient.invalidateQueries({ queryKey: mlKeys.course(courseId) });
      }

      if (!isMountedRef.current) return;

      const total = typeof data?.total === 'number' ? data.total : 0;
      const qWord = total === 1 ? 'question' : 'questions';

      if (variables?.save) {
        if (data?.model_used === 'fallback_rule') {
          toast.success(
            `Previewed difficulty for ${total} ${qWord} (fallback rules are not saved).`
          );
        } else {
          toast.success(`Predicted difficulty for ${total} ${qWord} (${savedCount} saved).`);
        }
      } else {
        toast.success(`Previewed difficulty for ${total} ${qWord}.`);
      }
    },
    onError: (error) => {
      if (!isMountedRef.current) return;
      toast.error(getAiErrorMessage(error, 'Could not predict question difficulty.'));
    },
  });

  const errorMessage = mutation.isError
    ? getAiErrorMessage(mutation.error, 'Could not predict question difficulty.')
    : null;

  return {
    ...mutation,
    errorMessage,
  };
}

export default usePredictDifficulty;
