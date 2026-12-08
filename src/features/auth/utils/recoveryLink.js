/**
 * Helpers for parsing and classifying Supabase password-recovery URLs.
 * Supports both token-hash query links and Supabase default access-token hash links.
 */

export const RECOVERY_MODES = Object.freeze({
    TOKEN_HASH: 'token_hash',
    ACCESS_TOKEN: 'access_token',
    EXPIRED: 'expired',
    UNSUPPORTED: 'unsupported',
});

function safeParseSearchParams(raw) {
    if (typeof raw !== 'string' || !raw) return new URLSearchParams();
    try {
        return new URLSearchParams(raw.replace(/^[?#]/, ''));
    } catch {
        return new URLSearchParams();
    }
}

function normalizeParam(value) {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    return trimmed || null;
}

/**
 * Checks whether a URL hash fragment represents a password-recovery redirect
 * (used on non-reset routes to catch misplaced recovery links without interfering with login).
 */
export function isRecoveryHash(hash) {
    if (typeof hash !== 'string' || !hash) return false;
    const params = safeParseSearchParams(hash);
    const type = normalizeParam(params.get('type'));
    const errorCode = normalizeParam(params.get('error_code'));
    const error = normalizeParam(params.get('error'));

    if (type === 'recovery') return true;
    if (errorCode === 'otp_expired') return true;
    if (error === 'access_denied' && (errorCode || params.has('error_description'))) return true;

    return false;
}

/**
 * Parses query and hash parameters on /reset-password without logging or mutating URL state.
 *
 * Supported formats:
 * - Format A (token_hash query): ?token_hash=TOKEN&type=recovery
 * - Format B (Supabase default hash): #access_token=TOKEN&refresh_token=TOKEN&type=recovery
 *
 * @param {string} [search=''] - URL query string (window.location.search)
 * @param {string} [hash=''] - URL hash fragment (window.location.hash)
 * @returns {{
 *   mode: 'token_hash' | 'access_token' | 'expired' | 'unsupported',
 *   tokenHash: string | null,
 *   accessToken: string | null,
 *   refreshToken: string | null,
 *   error: { code: string | null, error: string | null, description: string | null } | null,
 * }}
 */
export function parseRecoveryLink(search = '', hash = '') {
    const searchParams = safeParseSearchParams(search);
    const hashParams = safeParseSearchParams(hash);

    const errorCode =
        normalizeParam(hashParams.get('error_code')) ||
        normalizeParam(searchParams.get('error_code'));
    const errorName =
        normalizeParam(hashParams.get('error')) ||
        normalizeParam(searchParams.get('error'));
    const errorDescription =
        normalizeParam(hashParams.get('error_description')) ||
        normalizeParam(searchParams.get('error_description'));

    if (errorCode || errorName) {
        return {
            mode: RECOVERY_MODES.EXPIRED,
            tokenHash: null,
            accessToken: null,
            refreshToken: null,
            error: {
                code: errorCode,
                error: errorName,
                description: errorDescription,
            },
        };
    }

    const tokenHash =
        normalizeParam(searchParams.get('token_hash')) ||
        normalizeParam(searchParams.get('token'));
    const queryType = normalizeParam(searchParams.get('type'));

    if (tokenHash) {
        if (queryType && queryType !== 'recovery') {
            return {
                mode: RECOVERY_MODES.UNSUPPORTED,
                tokenHash: null,
                accessToken: null,
                refreshToken: null,
                error: null,
            };
        }

        return {
            mode: RECOVERY_MODES.TOKEN_HASH,
            tokenHash,
            accessToken: null,
            refreshToken: null,
            error: null,
        };
    }

    const accessToken = normalizeParam(hashParams.get('access_token'));
    const refreshToken = normalizeParam(hashParams.get('refresh_token'));
    const hashType = normalizeParam(hashParams.get('type'));

    if (accessToken && hashType === 'recovery') {
        return {
            mode: RECOVERY_MODES.ACCESS_TOKEN,
            tokenHash: null,
            accessToken,
            refreshToken,
            error: null,
        };
    }

    return {
        mode: RECOVERY_MODES.UNSUPPORTED,
        tokenHash: null,
        accessToken: null,
        refreshToken: null,
        error: null,
    };
}
