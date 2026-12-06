/**
 * Helpers for inspecting Supabase password-recovery URL query/hash fragments.
 */

export function isRecoveryHash(hash) {
    if (!hash || typeof hash !== 'string') return false;
    const params = new URLSearchParams(hash.replace(/^#/, ''));
    return (
        params.get('type') === 'recovery' ||
        params.has('access_token') ||
        params.get('error_code') === 'otp_expired' ||
        hash.includes('type=recovery') ||
        hash.includes('access_token')
    );
}

/**
 * Classifies the initial state of /reset-password from query + hash parameters.
 * @returns {{ tokenHash: string, mode: 'valid' | 'legacy_hash' | 'expired' }}
 */
export function resolveResetLinkState(search, hash) {
    const searchParams = new URLSearchParams(search || '');
    const tokenHash = searchParams.get('token_hash') || searchParams.get('token') || '';

    if (tokenHash) {
        return { tokenHash, mode: 'valid' };
    }

    const rawHash = typeof hash === 'string' ? hash : '';
    const hashParams = new URLSearchParams(rawHash.replace(/^#/, ''));

    const hasError =
        hashParams.get('error_code') === 'otp_expired' ||
        hashParams.get('error') === 'access_denied' ||
        rawHash.includes('error_code=otp_expired') ||
        rawHash.includes('error=access_denied');

    if (hasError) {
        return { tokenHash: '', mode: 'expired' };
    }

    const isLegacyHash =
        hashParams.get('type') === 'recovery' ||
        hashParams.has('access_token') ||
        rawHash.includes('type=recovery') ||
        rawHash.includes('access_token');

    if (isLegacyHash) {
        return { tokenHash: '', mode: 'legacy_hash' };
    }

    return { tokenHash: '', mode: 'expired' };
}
