import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { AuthContext } from '@/contexts/auth-context';
import { authService } from '@/features/auth/services/auth.service';
import { setSessionExpiredHandler } from '@/services/apiClient';
import { queryClient } from '@/services/queryClient';
import { tokenStorage } from '@/services/tokenStorage';
import { STORAGE_KEYS } from '@/constants/storageKeys';
import { ROLES } from '@/constants/roles';

/**
 * status:
 *   loading          checking a stored session
 *   authenticated    user is set
 *   unauthenticated  no valid session
 *   error            could not verify (network/server down); the session is kept
 * reason (when unauthenticated): 'logout' | 'expired' | null
 */
const SIGNED_OUT = { status: 'unauthenticated', user: null };

export function AuthProvider({ children }) {
    const [state, setState] = useState({ status: 'loading', user: null, reason: null });

    const loadCurrentUser = useCallback(async () => {
        if (!tokenStorage.getSession()) {
            setState({ ...SIGNED_OUT, reason: null });
            return;
        }

        setState((current) => ({ ...current, status: 'loading' }));

        try {
            const user = await authService.getMe();
            setState({ status: 'authenticated', user, reason: null });
        } catch (error) {
            const httpStatus = error.response?.status;
            if (httpStatus === 401 || httpStatus === 403) {
                tokenStorage.clear();
                setState({ ...SIGNED_OUT, reason: null });
            } else {
                setState({ status: 'error', user: null, reason: null });
            }
        }
    }, []);

    useEffect(() => {
        loadCurrentUser();
    }, [loadCurrentUser]);

    // The API client calls this when a session can no longer be renewed.
    useEffect(
        () =>
            setSessionExpiredHandler(() => {
                queryClient.clear();
                setState({ ...SIGNED_OUT, reason: 'expired' });
                toast.error('Your session has expired. Please log in again.', { id: 'session-expired' });
            }),
        []
    );

    // Logging out in one tab logs out every tab.
    useEffect(() => {
        const onStorage = (event) => {
            const isSessionKey = event.key === STORAGE_KEYS.SESSION || event.key === null;
            if (isSessionKey && !tokenStorage.getSession()) {
                queryClient.clear();
                setState({ ...SIGNED_OUT, reason: 'logout' });
            }
        };

        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    const signIn = useCallback(({ user, session }) => {
        tokenStorage.setSession(session);
        queryClient.clear();
        setState({ status: 'authenticated', user, reason: null });
    }, []);

    const clearSession = useCallback(() => {
        tokenStorage.clear();
        queryClient.clear();
        setState({ ...SIGNED_OUT, reason: 'logout' });
    }, []);

    const signOut = useCallback(async () => {
        const accessToken = tokenStorage.getAccessToken();

        // Sign out locally first, so the UI responds instantly even if the API is slow.
        tokenStorage.clear();
        queryClient.clear();
        setState({ ...SIGNED_OUT, reason: 'logout' });

        if (accessToken) {
            try {
                await authService.logout(accessToken);
            } catch {
                // Local sign-out already completed.
            }
        }
    }, []);

    const updateUser = useCallback((updatedUser) => {
        setState((current) => ({
            ...current,
            user: current.user ? { ...current.user, ...updatedUser } : updatedUser,
        }));
    }, []);

    const value = useMemo(
        () => ({
            status: state.status,
            user: state.user,
            reason: state.reason,
            isAuthenticated: state.status === 'authenticated',
            isAdmin: state.user?.role === ROLES.ADMIN,
            signIn,
            signOut,
            clearSession,
            updateUser,
            retry: loadCurrentUser,
        }),
        [state, signIn, signOut, clearSession, updateUser, loadCurrentUser]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}