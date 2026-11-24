import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { useSendMessage } from './useSendMessage';
import { getErrorMessage, getErrorCode } from '@/utils/getErrorMessage';

const STORAGE_PREFIX = 'coursemind_chat_';

function getStorageKey(courseId) {
    return `${STORAGE_PREFIX}${courseId}`;
}

function loadInitialState(courseId) {
    if (typeof window === 'undefined') return { sessionId: null, messages: [] };
    try {
        const stored = sessionStorage.getItem(getStorageKey(courseId));
        if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed.messages)) {
                return {
                    sessionId: parsed.sessionId || null,
                    messages: parsed.messages,
                };
            }
        }
    } catch {
        // Ignore session storage parse errors
    }
    return { sessionId: null, messages: [] };
}

/**
 * useChatSession - Coordinates chat session state, optimistic UI updates,
 * answer preferences, evidence ratings, and session persistence per course.
 */
export function useChatSession(courseId) {
    const initialState = loadInitialState(courseId);
    const [sessionId, setSessionId] = useState(initialState.sessionId);
    const [messages, setMessages] = useState(initialState.messages);
    const [lastFailedData, setLastFailedData] = useState(null);

    const sessionIdRef = useRef(sessionId);

    useEffect(() => {
        sessionIdRef.current = sessionId;
    }, [sessionId]);

    // Persist active conversation to sessionStorage
    useEffect(() => {
        if (!courseId) return;
        try {
            sessionStorage.setItem(
                getStorageKey(courseId),
                JSON.stringify({ sessionId, messages })
            );
        } catch {
            // Storage quota exceeded or disabled
        }
    }, [courseId, sessionId, messages]);

    const { mutateAsync: sendMutation, isPending } = useSendMessage(courseId);

    const newChat = useCallback(() => {
        setSessionId(null);
        setMessages([]);
        setLastFailedData(null);
        try {
            sessionStorage.removeItem(getStorageKey(courseId));
        } catch {
            // ignore
        }
        toast.success('Started a new conversation');
    }, [courseId]);

    const sendMessage = useCallback(
        async (questionText, options = {}) => {
            const trimmed = questionText.trim();
            if (!trimmed || isPending) return false;

            const userMessageId = `user-${Date.now()}`;
            const userMsg = {
                id: userMessageId,
                role: 'user',
                content: trimmed,
                timestamp: new Date().toISOString(),
            };

            setMessages((prev) => [...prev, userMsg]);
            setLastFailedData(null);

            try {
                const response = await sendMutation({
                    question: trimmed,
                    session_id: sessionIdRef.current,
                    depth: options.depth,
                    simplify: options.simplify,
                    include_examples: options.include_examples,
                });

                const assistantMsg = {
                    id: response.message_id || `asst-${Date.now()}`,
                    role: 'assistant',
                    content: response.answer,
                    timestamp: new Date().toISOString(),
                    depth: response.depth || options.depth,
                    simplified: Boolean(response.simplified ?? options.simplify),
                    include_examples: Boolean(response.include_examples ?? options.include_examples),
                    evidence_strength:
                        response.evidence_strength ||
                        (response.insufficient_evidence ? 'insufficient' : 'strong'),
                    insufficient_evidence: Boolean(response.insufficient_evidence),
                    contains_ai_examples: Boolean(response.contains_ai_examples),
                    ai_examples: response.ai_examples || [],
                    sources: response.sources || [],
                    rating: null,
                };

                if (response.session_id) {
                    setSessionId(response.session_id);
                }

                setMessages((prev) => [...prev, assistantMsg]);
                return true;
            } catch (err) {
                const status = err?.response?.status;
                const code = getErrorCode(err);
                const reqId = err?.response?.data?.error?.request_id;
                let userFriendlyError = 'The AI assistant is temporarily unavailable. Please try again.';

                if (status === 404) {
                    userFriendlyError =
                        'The AI chat service is not available on this server or the course session was not found.';
                } else if (status === 429) {
                    userFriendlyError =
                        'Daily AI query limit reached. Your token quota will reset at 00:00 UTC.';
                } else if (status === 503 || code === 'SERVICE_UNAVAILABLE') {
                    userFriendlyError =
                        'The AI assistant is temporarily busy or unreachable. Your question was saved — please retry.';
                } else if (err?.code === 'ECONNABORTED' || err?.message?.includes('timeout')) {
                    userFriendlyError =
                        'Reading course materials and generating your answer took longer than 60 seconds. Please try a more specific question.';
                } else {
                    userFriendlyError = getErrorMessage(err, userFriendlyError);
                }

                setLastFailedData({ question: trimmed, options });

                const errorMsg = {
                    id: `err-${Date.now()}`,
                    role: 'assistant',
                    isError: true,
                    content: userFriendlyError,
                    requestId: reqId,
                    timestamp: new Date().toISOString(),
                    failedQuestion: trimmed,
                };

                setMessages((prev) => [...prev, errorMsg]);
                toast.error(userFriendlyError);
                return false;
            }
        },
        [isPending, sendMutation]
    );

    const retryLastMessage = useCallback(() => {
        if (!lastFailedData) return;
        sendMessage(lastFailedData.question, lastFailedData.options);
    }, [lastFailedData, sendMessage]);

    const rateMessage = useCallback((messageId, rating) => {
        setMessages((prev) =>
            prev.map((msg) => {
                if (msg.id === messageId) {
                    const nextRating = msg.rating === rating ? null : rating;
                    return { ...msg, rating: nextRating };
                }
                return msg;
            })
        );
    }, []);

    return {
        sessionId,
        messages,
        isPending,
        sendMessage,
        newChat,
        retryLastMessage,
        rateMessage,
        lastFailedQuestion: lastFailedData?.question || null,
    };
}

export default useChatSession;
