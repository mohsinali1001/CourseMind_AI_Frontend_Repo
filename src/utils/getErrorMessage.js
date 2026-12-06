const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

/** Friendly fallbacks used only when the server did not send its own message. */
const STATUS_MESSAGES = Object.freeze({
    400: 'Some of the information you entered is not valid.',
    403: 'You do not have permission to do that.',
    404: 'We could not find what you were looking for.',
    409: 'That action conflicts with the current state. Refresh and try again.',
    413: 'That file is too large. PDF files can be up to 25 MB.',
    429: 'Too many requests. Please wait a moment and try again.',
    503: 'A service is temporarily unavailable. Please try again shortly.',
});

/** Coerce an error message value into a readable string, or null if unusable. */
export function coerceErrorMessage(value) {
    if (typeof value === 'string') {
        const trimmed = value.trim();
        return trimmed || null;
    }

    if (Array.isArray(value)) {
        const parts = value
            .map((item) => {
                if (typeof item === 'string') return item.trim();
                if (!item || typeof item !== 'object') return '';
                const msg =
                    typeof item.msg === 'string'
                        ? item.msg.trim()
                        : typeof item.message === 'string'
                          ? item.message.trim()
                          : '';
                return msg;
            })
            .filter(Boolean);
        return parts.length > 0 ? parts.join('; ') : null;
    }

    if (value && typeof value === 'object') {
        const nested = value.message ?? value.msg;
        if (typeof nested === 'string' && nested.trim()) return nested.trim();
        return null;
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
        return String(value);
    }

    return null;
}

/** Human-readable message for any error thrown by the API client. */
export function getErrorMessage(error, fallback = DEFAULT_MESSAGE) {
    const apiMessage = coerceErrorMessage(error?.response?.data?.error?.message);
    if (apiMessage) return apiMessage;

    if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') {
        return 'The request timed out. Please try again.';
    }
    if (error?.request && !error.response) {
        return 'Unable to reach the server. Check your connection and try again.';
    }

    const status = error?.response?.status;
    if (status && STATUS_MESSAGES[status]) return STATUS_MESSAGES[status];

    return coerceErrorMessage(fallback) ?? DEFAULT_MESSAGE;
}

/** Backend error code such as EMAIL_ALREADY_REGISTERED, or null. */
export function getErrorCode(error) {
    return error?.response?.data?.error?.code ?? null;
}

/** HTTP status of the failed response, or null for network errors. */
export function getErrorStatus(error) {
    return error?.response?.status ?? null;
}

/** The backend request_id, shown in "technical details" so logs can be traced. */
export function getRequestId(error) {
    return error?.response?.data?.error?.request_id ?? null;
}

/**
 * Missing and not-yours look identical on purpose (404). A malformed id in the URL
 * is rejected with 400, which the user also experiences as "not found".
 */
export function isNotFoundError(error) {
    const status = getErrorStatus(error);
    if (status === 404) return true;
    return status === 400 && getErrorCode(error) === 'VALIDATION_ERROR';
}

/** True for failures the user cannot fix (5xx, or a reply that is not our envelope). */
export function isUnexpectedError(error) {
    const status = getErrorStatus(error);
    if (status === null) return false; // network and timeout errors have their own message
    if (status >= 500 && status !== 503) return true;
    return !error?.response?.data?.error?.code;
}

/** Seconds to wait before retrying a 429, from the Retry-After header (default 10). */
export function getRetryAfterSeconds(error, fallback = 10) {
    const header = Number(error?.response?.headers?.['retry-after']);
    return Number.isFinite(header) && header > 0 ? Math.ceil(header) : fallback;
}

/**
 * Turns the backend's validation details into { fieldName: message }
 * so forms can show server-side errors beside the right input.
 */
export function getFieldErrors(error) {
    const details = error?.response?.data?.error?.details;
    if (!Array.isArray(details)) return {};

    return details.reduce((fields, { field, message }) => {
        if (field && !fields[field]) fields[field] = message;
        return fields;
    }, {});
}

/** Everything a screen needs to render an error, in one object. */
export function getErrorInfo(error, fallback = DEFAULT_MESSAGE) {
    return {
        message: getErrorMessage(error, fallback),
        code: getErrorCode(error),
        status: getErrorStatus(error),
        requestId: getRequestId(error),
        fieldErrors: getFieldErrors(error),
        isNotFound: isNotFoundError(error),
        isUnexpected: isUnexpectedError(error),
    };
}
