import {
    coerceErrorMessage,
    getErrorMessage,
    getErrorCode,
    getErrorStatus,
} from './getErrorMessage.js';

const AI_STATUS_MESSAGES = Object.freeze({
    429: "You've reached your daily AI request limit. Please try again tomorrow or later.",
    503: 'The AI service is temporarily unavailable. Please try again shortly.',
});

/**
 * Returns a student-friendly error message for AI-related requests.
 *
 * Rules:
 * - 429: Friendly message explaining daily AI limit reached.
 * - 503: Friendly message explaining AI service temporarily unavailable.
 * - AI_SERVICE_4xx: Uses the specific message returned by the backend response.
 * - Fallback: Delegates to standard getErrorMessage.
 *
 * @param {any} error
 * @param {string} [fallbackMessage]
 * @param {{ context?: 'ml' | string }} [options]
 * @returns {string}
 */
export function getAiErrorMessage(error, fallbackMessage, options = {}) {
    if (!error) return getErrorMessage(error, fallbackMessage);

    const status = getErrorStatus(error);
    const code = getErrorCode(error);
    const responseMessage = coerceErrorMessage(error?.response?.data?.error?.message);

    // Axios timeout errors
    if (
        error?.code === 'ECONNABORTED' ||
        (typeof error?.message === 'string' && /timeout/i.test(error.message))
    ) {
        if (options?.context === 'ml') {
            return 'ML training took too long. Please try again in a moment.';
        }
        return 'This is taking longer than expected. Please try again in a moment.';
    }

    // 422 / AI_SERVICE_4xx: use the backend's plain-language reason if present
    if (
        status === 422 ||
        code === 'AI_SERVICE_422' ||
        code === 'AI_SERVICE_4xx' ||
        (typeof code === 'string' && code.startsWith('AI_SERVICE_4'))
    ) {
        if (responseMessage) return responseMessage;
    }

    // 429: Daily AI limit reached
    if (status === 429 || code === 'RATE_LIMIT_EXCEEDED') {
        return AI_STATUS_MESSAGES[429];
    }

    // 503: AI service temporarily unavailable
    if (status === 503 || code === 'SERVICE_UNAVAILABLE') {
        return AI_STATUS_MESSAGES[503];
    }

    // Fallback to standard error utility
    return getErrorMessage(error, fallbackMessage);
}

export default getAiErrorMessage;
