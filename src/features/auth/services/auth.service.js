import { apiClient, unwrap } from '@/services/apiClient';

// Auth calls are excluded from the automatic refresh-and-retry logic.
const NO_REFRESH = { skipAuthRefresh: true };

export const authService = {
    register: (payload) => apiClient.post('/auth/register', payload, NO_REFRESH).then(unwrap),

    login: (payload) => apiClient.post('/auth/login', payload, NO_REFRESH).then(unwrap),

    /** Uses the token passed in, because the stored one is already cleared at logout. */
    logout: (accessToken) =>
        apiClient
            .post('/auth/logout', null, {
                ...NO_REFRESH,
                headers: { Authorization: `Bearer ${accessToken}` },
            })
            .then(unwrap),

    getMe: () =>
        apiClient
            .get('/auth/me')
            .then(unwrap)
            .then((data) => data.user),

    updateMe: (payload) =>
        apiClient
            .patch('/auth/me', payload)
            .then(unwrap)
            .then((data) => data.user),

    forgotPassword: (email) =>
        apiClient.post('/auth/forgot-password', { email }, NO_REFRESH).then(unwrap),

    resetPassword: (token_hash, password) =>
        apiClient.post('/auth/reset-password', { token_hash, password }, NO_REFRESH).then(unwrap),

    deleteAccount: () =>
        apiClient.delete('/auth/me').then(unwrap),
};