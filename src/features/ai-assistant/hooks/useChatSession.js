import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { useSendMessage } from './useSendMessage';
import { chatService } from '../services/chat.service';
import { chatKeys } from './chatKeys';
import { normalizeStoredMessage } from '../utils/normalizeChatSources';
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
 * session resumption & history loading, and session persistence per course.
 */
export function useChatSession(courseId) {
    const queryClient = useQueryClient();
    const initialState = loadInitialState(courseId);
    const [sessionId, setSessionId] = useState(initialState.sessionId);
    const [activeSession, setActiveSession] = useState(null);
    const [messages, setMessages] = useState(initialState.messages);
    const [lastFailedData, setLastFailedData] = useState(null);
    const [loadingSessionId, setLoadingSessionId] = useState(null);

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

    /**
     * Resolves document title lookup map from cached TanStack queries for this course.
     */
    const getDocumentMap = useCallback(() => {
        const docMap = {};
        try {
            const queries = queryClient.getQueriesData({ queryKey: ['documents', courseId] });
            for (const [, data] of queries) {
                const items = Array.isArray(data) ? data : data?.items;
                if (Array.isArray(items)) {
                    for (const doc of items) {
                        if (doc?.id) {
                            docMap[doc.id] = doc.title || doc.file_name || doc.name || 'Document';
                        }
                    }
                }
            }
        } catch {
            // Ignore cache read failures
        }
        return docMap;
    }, [courseId, queryClient]);

    /**
     * Loads and resumes a previous chat session from backend history.
     */
    const loadSession = useCallback(
        async (targetSessionId) => {
            if (!courseId || !targetSessionId) return false;
            if (loadingSessionId === targetSessionId) return false;

            setLoadingSessionId(targetSessionId);
            try {
                const data = await chatService.getSession(courseId, targetSessionId);
                const docMap = getDocumentMap();

                const rawMessages = Array.isArray(data?.messages) ? data.messages : [];
                const normalizedMessages = rawMessages
                    .map((msg) => normalizeStoredMessage(msg, docMap))
                    .filter(Boolean);

                const sessionObj = data?.session || { id: targetSessionId, title: 'Chat Session' };

                setSessionId(targetSessionId);
                setActiveSession(sessionObj);
                setMessages(normalizedMessages);
                setLastFailedData(null);

                try {
                    sessionStorage.setItem(
                        getStorageKey(courseId),
                        JSON.stringify({ sessionId: targetSessionId, messages: normalizedMessages })
                    );
                } catch {
                    // ignore
                }

                return true;
            } catch (err) {
                const status = err?.response?.status;
                if (status === 404) {
                    // Unknown or foreign session: clear selection and show toast as required
                    if (sessionIdRef.current === targetSessionId) {
                        setSessionId(null);
                        setActiveSession(null);
                        try {
                            sessionStorage.removeItem(getStorageKey(courseId));
                        } catch {
                            // ignore
                        }
                    }
                    toast.error('Chat session not found or does not belong to this course.');
                } else {
                    toast.error(getErrorMessage(err, 'Failed to load conversation history.'));
                }
                return false;
            } finally {
                setLoadingSessionId(null);
            }
        },
        [courseId, loadingSessionId, getDocumentMap]
    );

    const { mutateAsync: sendMutation, isPending } = useSendMessage(courseId);

    const newChat = useCallback(() => {
        setSessionId(null);
        setActiveSession(null);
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
                const isFirstMessage = !sessionIdRef.current;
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
                    // Refresh sessions list whenever a new chat creates a session or updates
                    if (isFirstMessage || response.session_id !== sessionIdRef.current) {
                        queryClient.invalidateQueries({ queryKey: chatKeys.sessions(courseId) });
                    }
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
                    // If continuing an old session that was removed, clear session id
                    setSessionId(null);
                    setActiveSession(null);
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
        [courseId, isPending, sendMutation, queryClient]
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
        activeSession,
        messages,
        isPending,
        loadingSessionId,
        loadSession,
        sendMessage,
        newChat,
        retryLastMessage,
        rateMessage,
        lastFailedQuestion: lastFailedData?.question || null,
    };
}

export default useChatSession;
