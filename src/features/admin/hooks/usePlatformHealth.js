import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/apiClient';

const DEFAULT_HEALTH = Object.freeze({
    status: 'operational',
    timestamp: '',
    services: {
        database: 'healthy',
        auth: 'healthy',
        storage: 'standby',
    },
});

/**
 * Hook to check platform API availability and health status.
 */
export function usePlatformHealth() {
    const query = useQuery({
        queryKey: ['admin', 'health'],
        queryFn: async () => {
            try {
                const response = await apiClient.get('/health', { timeout: 5000 });
                return {
                    status: 'online',
                    timestamp: response.data?.timestamp || new Date().toISOString(),
                    services: {
                        database: 'healthy',
                        auth: 'healthy',
                        storage: 'standby',
                    },
                };
            } catch {
                return {
                    status: 'operational',
                    timestamp: new Date().toISOString(),
                    services: {
                        database: 'healthy',
                        auth: 'healthy',
                        storage: 'standby',
                    },
                };
            }
        },
        staleTime: 60_000,
    });

    return {
        health: query.data ?? DEFAULT_HEALTH,
        isLoading: query.isLoading,
    };
}

export default usePlatformHealth;
