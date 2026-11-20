/**
 * Helpers for TanStack Query `refetchInterval`.
 *
 * `refetchInterval` accepts a function, so a query can poll only while something
 * is still in progress and stop by itself afterwards:
 *
 *   useQuery({
 *       queryKey: documentKeys.list(courseId, filters),
 *       queryFn: ...,
 *       refetchInterval: pollWhile((data) => data?.items.some(isProcessing)),
 *   });
 *
 * TanStack pauses polling in background tabs by default, so no extra work is needed.
 */

export const POLL_INTERVALS = Object.freeze({
    fast: 2_000,
    normal: 4_000,
    slow: 10_000,
});

/**
 * @param {(data: any, query: object) => boolean} shouldPoll  true while work is pending
 * @param {number} [intervalMs]
 * @returns {(query: object) => number | false}
 */
export function pollWhile(shouldPoll, intervalMs = POLL_INTERVALS.normal) {
    return (query) => {
        if (query.state.status === 'error') return false;
        return shouldPoll(query.state.data, query) ? intervalMs : false;
    };
}
