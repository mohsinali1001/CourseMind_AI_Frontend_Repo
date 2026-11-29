import { useQuery } from '@tanstack/react-query';
import { mlService } from '../services/ml.service';
import { mlKeys } from './mlKeys';

/**
 * Fetches global pooled performance model status and history (admin only).
 */
export function usePerformanceStatus({ enabled = true } = {}) {
    return useQuery({
        queryKey: mlKeys.performanceStatus(),
        queryFn: () => mlService.getPerformanceStatus(),
        enabled,
        staleTime: 60 * 1000,
    });
}
