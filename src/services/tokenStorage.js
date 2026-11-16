import { STORAGE_KEYS } from '@/constants/storageKeys';

// Used only if localStorage is unavailable (some private modes): the session
// then lasts until the page is reloaded instead of failing silently.
let fallbackSession = null;

function isValid(session) {
    return Boolean(session?.access_token && session?.refresh_token);
}

function read() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEYS.SESSION);
        if (!raw) return null;
        const session = JSON.parse(raw);
        return isValid(session) ? session : null;
    } catch {
        return fallbackSession;
    }
}

export const tokenStorage = {
    getSession: read,

    getAccessToken: () => read()?.access_token ?? null,

    getRefreshToken: () => read()?.refresh_token ?? null,

    setSession(session) {
        const value = {
            access_token: session.access_token,
            refresh_token: session.refresh_token,
            expires_at: session.expires_at ?? null,
        };

        try {
            window.localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(value));
            fallbackSession = null;
        } catch {
            fallbackSession = value;
        }
    },

    clear() {
        fallbackSession = null;
        try {
            window.localStorage.removeItem(STORAGE_KEYS.SESSION);
        } catch {
            // Nothing to clear if storage is unavailable.
        }
    },
};