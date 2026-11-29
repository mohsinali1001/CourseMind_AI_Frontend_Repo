import { useQuery } from '@tanstack/react-query';
import { mlService } from '../services/ml.service';
import { mlKeys } from './mlKeys';

/**
 * Fetches global anonymised K-Means learning-pattern model status and history.
 */
export function usePatternsStatus({ enabled = true } = {}) {
    return useQuery({
        queryKey: mlKeys.patternsStatus(),
        queryFn: () => mlService.getPatternsStatus(),
        enabled,
        staleTime: 60 * 1000,
    });
}
