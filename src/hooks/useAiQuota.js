import { useSyncExternalStore } from 'react';
import { aiQuotaStore } from '@/services/aiQuota';

/**
 * Hook to read and subscribe to the daily AI quota remaining count.
 * Uses useSyncExternalStore for tear-free React updates and clean unsubscription.
 *
 * @returns {number|null} Current remaining AI requests, or null if unknown.
 */
export function useAiQuota() {
    return useSyncExternalStore(
        aiQuotaStore.subscribe,
        aiQuotaStore.getRemaining,
        aiQuotaStore.getRemaining
    );
}

export default useAiQuota;
