import { useQuery } from '@tanstack/react-query';
import { practiceService } from '../services/practice.service';
import { practiceKeys } from './practiceKeys';

/**
 * Fetches the authoritative MCQ session report once upon session completion.
 * Strictly gated by isMcqSession so format-aware (non-MCQ) and past-paper
 * sessions never call the MCQ-only /report endpoint.
 */
export function useSessionReport(courseId, sessionId, { enabled = true } = {}) {
    return useQuery({
        queryKey: practiceKeys.report(courseId, sessionId),
        queryFn: () => practiceService.getSessionReport(courseId, sessionId),
        enabled: Boolean(courseId && sessionId && enabled),
        staleTime: Infinity,
        retry: 1,
    });
}

export default useSessionReport;
