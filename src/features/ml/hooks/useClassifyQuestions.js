import { useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { mlService } from '../services/ml.service';
import { mlKeys } from './mlKeys';

/**
 * Preview and batch-save topic classification suggestions for past-paper questions.
 * Preview calls pass `{ save: false }`; V4-B save calls pass `{ save: true, ... }`.
 */
export function useClassifyQuestions(courseId) {
  const queryClient = useQueryClient();
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const mutation = useMutation({
    mutationFn: (payload = { save: false }) => mlService.classifyQuestions(courseId, payload),
    onSuccess: (_data, variables) => {
      if (variables?.save && courseId) {
        queryClient.invalidateQueries({ queryKey: mlKeys.course(courseId) });
      }
    },
    onError: (error, variables) => {
      if (!isMountedRef.current) return;
      if (variables?.save) {
        toast.error(getAiErrorMessage(error, 'Failed to save suggested topics.'));
      }
    },
  });

  const errorMessage = mutation.isError
    ? getAiErrorMessage(mutation.error, 'Could not generate topic suggestions.')
    : null;

  return {
    ...mutation,
    errorMessage,
  };
}

export default useClassifyQuestions;
