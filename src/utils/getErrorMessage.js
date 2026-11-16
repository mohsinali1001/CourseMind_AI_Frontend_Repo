const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

/** Human-readable message for any error thrown by the API client. */
export function getErrorMessage(error, fallback = DEFAULT_MESSAGE) {
    const apiMessage = error?.response?.data?.error?.message;
    if (apiMessage) return apiMessage;

    if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') {
        return 'The request timed out. Please try again.';
    }
    if (error?.request && !error.response) {
        return 'Unable to reach the server. Check your connection and try again.';
    }
    return fallback;
}

/** Backend error code such as EMAIL_ALREADY_REGISTERED, or null. */
export function getErrorCode(error) {
    return error?.response?.data?.error?.code ?? null;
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