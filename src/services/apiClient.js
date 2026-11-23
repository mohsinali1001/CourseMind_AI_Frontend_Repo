import axios from 'axios';
import { tokenStorage } from '@/services/tokenStorage';
import { aiQuotaStore } from './aiQuota';

const baseURL = import.meta.env.VITE_API_URL;

if (!baseURL) {
    throw new Error('VITE_API_URL is not set. Copy .env.example to .env and restart the dev server.');
}

const TIMEOUT_MS = 20_000;

export const apiClient = axios.create({ baseURL, timeout: TIMEOUT_MS });

// A bare client for the refresh call. It has no interceptors, so it can never loop.
const refreshClient = axios.create({ baseURL, timeout: TIMEOUT_MS });

let sessionExpiredHandler = null;

/** AuthProvider registers here to learn that the session could not be renewed. */
export function setSessionExpiredHandler(handler) {
    sessionExpiredHandler = handler;
    return () => {
        if (sessionExpiredHandler === handler) sessionExpiredHandler = null;
    };
}

function expireSession() {
    tokenStorage.clear();
    sessionExpiredHandler?.();
}

// Single-flight: if five requests fail at once, only one refresh call is made.
let refreshPromise = null;

function refreshSession() {
    if (!refreshPromise) {
        refreshPromise = refreshClient
            .post('/auth/refresh', { refresh_token: tokenStorage.getRefreshToken() })
            .then((response) => {
                const { session } = response.data.data;
                tokenStorage.setSession(session);
                return session.access_token;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
}

apiClient.interceptors.request.use((config) => {
    if (!config.headers.Authorization) {
        const token = tokenStorage.getAccessToken();
        if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

function syncAiQuotaHeader(headers) {
    if (!headers) return;
    let rawValue;
    if (typeof headers.get === 'function') {
        rawValue = headers.get('x-ai-requests-remaining');
    } else {
        const key = Object.keys(headers).find(
            (k) => k.toLowerCase() === 'x-ai-requests-remaining'
        );
        if (key) rawValue = headers[key];
    }
    if (rawValue !== undefined && rawValue !== null && rawValue !== '') {
        const parsed = Number(rawValue);
        if (Number.isFinite(parsed) && parsed >= 0) {
            aiQuotaStore.setRemaining(parsed);
        }
    }
}

apiClient.interceptors.response.use(
    (response) => {
        syncAiQuotaHeader(response?.headers);
        return response;
    },
    async (error) => {
        if (error?.response?.headers) {
            syncAiQuotaHeader(error.response.headers);
        }
        const { config, response } = error;

        const canRefresh =
            response?.status === 401 &&
            config &&
            !config.skipAuthRefresh &&
            !config._retried &&
            tokenStorage.getRefreshToken();

        if (!canRefresh) throw error;

        config._retried = true;

        // Another request may already have renewed the session while this one was in flight.
        const currentToken = tokenStorage.getAccessToken();
        const sentToken = config.headers.Authorization?.replace('Bearer ', '');
        if (currentToken && sentToken && currentToken !== sentToken) {
            config.headers.Authorization = `Bearer ${currentToken}`;
            return apiClient(config);
        }

        let accessToken;
        try {
            accessToken = await refreshSession();
        } catch (refreshError) {
            // 401 means the refresh token itself is dead: the user must log in again.
            // Anything else (network, server down, rate limit) keeps the session.
            if (refreshError.response?.status === 401) {
                expireSession();
                throw error;
            }
            throw refreshError;
        }

        config.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(config);
    }
);

/** Backend envelope { success, data } -> data */
export const unwrap = (response) => response.data.data;

/** Backend envelope { success, data, meta } -> { items, meta } */
export const unwrapList = (response) => ({
    items: response.data.data,
    meta: response.data.meta,
});