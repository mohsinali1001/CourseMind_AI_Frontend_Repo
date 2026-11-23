/**
 * Subscribable store for AI daily request quota remaining.
 * Holds: remaining (number | null).
 * Initial state: null (unknown until received from x-ai-requests-remaining header or API).
 */
let remaining = null;
const listeners = new Set();

export const aiQuotaStore = {
    /**
     * Read the current remaining quota count.
     * @returns {number|null}
     */
    getRemaining() {
        return remaining;
    },

    /**
     * Update remaining quota count and notify subscribers if changed.
     * @param {number|string|null} value
     */
    setRemaining(value) {
        let nextValue = null;
        if (value !== null && value !== undefined && value !== '') {
            const parsed = Number(value);
            if (Number.isFinite(parsed) && parsed >= 0) {
                nextValue = Math.floor(parsed);
            }
        }

        if (nextValue !== remaining) {
            remaining = nextValue;
            listeners.forEach((listener) => {
                try {
                    listener(remaining);
                } catch {
                    // Suppress listener errors
                }
            });
        }
    },

    /**
     * Subscribe to quota updates.
     * @param {() => void} listener
     * @returns {() => void} Unsubscribe function
     */
    subscribe(listener) {
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    },

    /**
     * Reset store back to null.
     */
    reset() {
        this.setRemaining(null);
    },
};

export default aiQuotaStore;
