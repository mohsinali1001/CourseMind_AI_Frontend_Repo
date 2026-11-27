import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/apiClient';

const UNAVAILABLE_HEALTH = Object.freeze({
    overallStatus: 'unavailable',
    checks: {
        api: 'unavailable',
        database: 'unavailable',
        aiService: 'unavailable',
        worker: 'unavailable',
        workerLastSeenAt: null,
        workerMessage: null,
        geminiKey: 'unavailable',
    },
});

function normalizeCheckStatus(status) {
    const val = String(status || '').toLowerCase();
    if (val === 'healthy' || val === 'configured') return 'healthy';
    if (val === 'degraded' || val === 'not_configured') return 'degraded';
    if (val === 'unhealthy') return 'unavailable';
    return 'unavailable';
}

/**
 * Polls GET /health/full every 30s (accepting both 200 and 503 responses)
 * and surfaces truthful service-by-service health without faking Healthy.
 */
export function usePlatformHealth() {
    const query = useQuery({
        queryKey: ['admin', 'health', 'full'],
        queryFn: async () => {
            try {
                const response = await apiClient.get('/health/full', {
                    timeout: 6000,
                    validateStatus: (status) => status === 200 || status === 503,
                });

                const payload = response.data?.data ?? response.data ?? {};
                const checks = payload.checks ?? {};
                const aiService = checks.ai_service ?? {};
                const aiSubChecks = aiService.checks ?? {};
                const workerCheck = aiSubChecks.worker ?? null;
                const providerCheck = aiSubChecks.ai_provider ?? null;

                const overallRaw = String(payload.status || '').toLowerCase();
                const overallStatus =
                    overallRaw === 'healthy'
                        ? 'healthy'
                        : overallRaw === 'degraded'
                            ? 'degraded'
                            : 'unavailable';

                return {
                    overallStatus,
                    checks: {
                        api: normalizeCheckStatus(checks.api?.status),
                        database: normalizeCheckStatus(checks.database?.status),
                        aiService: normalizeCheckStatus(aiService.status),
                        worker: workerCheck ? normalizeCheckStatus(workerCheck.status) : 'unavailable',
                        workerLastSeenAt: workerCheck?.last_seen_at ?? null,
                        workerMessage: workerCheck?.message ?? null,
                        geminiKey: providerCheck ? normalizeCheckStatus(providerCheck.status) : 'unavailable',
                    },
                };
            } catch {
                return UNAVAILABLE_HEALTH;
            }
        },
        refetchInterval: 30_000,
        refetchIntervalInBackground: false,
        retry: 1,
    });

    return {
        health: query.data ?? UNAVAILABLE_HEALTH,
        isLoading: query.isLoading,
    };
}

export default usePlatformHealth;
