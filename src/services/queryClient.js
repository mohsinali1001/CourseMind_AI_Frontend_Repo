import { QueryClient } from '@tanstack/react-query';

const MAX_RETRIES = 2;

/** Retry network failures and 5xx errors. Never retry 4xx: the answer will not change. */
function shouldRetry(failureCount, error) {
    const status = error?.response?.status;
    if (status && status < 500) return false;
    return failureCount < MAX_RETRIES;
}

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60_000,
            gcTime: 5 * 60_000,
            retry: shouldRetry,
            refetchOnWindowFocus: false,
        },
        mutations: { retry: false },
    },
});