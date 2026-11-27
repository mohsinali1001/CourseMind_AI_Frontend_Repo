import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Offcanvas from 'react-bootstrap/Offcanvas';
import { useReadyDocuments } from '@/features/documents/hooks/useReadyDocuments';
import { useCourse } from '@/features/courses/hooks/useCourse';
import { useAiQuota } from '@/hooks/useAiQuota';
import { useChatSession } from '../hooks/useChatSession';
import { useChatSessions } from '../hooks/useChatSessions';
import { DEFAULT_CHAT_PREFERENCES } from '../constants';
import { getChatPreferencesStorageKey } from '@/constants/storageKeys';
import ChatHeader from '../components/ChatHeader';
import ChatMessageList from '../components/ChatMessageList';
import ChatComposer from '../components/ChatComposer';
import ChatSessionList from '../components/ChatSessionList';

/**
 * AIChatPage - Main course AI Assistant Workspace with Chat History & Session Resumption.
 * Cohesive border-bounded shell with integrated desktop history rail and mobile Offcanvas drawer.
 */
export default function AIChatPage() {
    const { courseId } = useParams();

    // Course details for code display and persistence
    const { course } = useCourse(courseId);
    const courseCode = useMemo(() => course?.code || course?.title || 'CS-301', [course]);

    // Grounding documents check
    const { documents, hasReady, isLoading: isDocsLoading } = useReadyDocuments(courseId);
    const readyCount = documents.length;
    const remainingQuota = useAiQuota();
    const isQuotaExhausted = remainingQuota === 0;

    // Chat preferences initialized from course-scoped localStorage
    const [preferences, setPreferences] = useState(() => {
        if (typeof window === 'undefined') return DEFAULT_CHAT_PREFERENCES;
        try {
            const raw = localStorage.getItem(getChatPreferencesStorageKey(courseId));
            if (raw) {
                const parsed = JSON.parse(raw);
                return {
                    depth: parsed.depth || DEFAULT_CHAT_PREFERENCES.depth,
                    simplify: Boolean(parsed.simplify),
                    include_examples: Boolean(parsed.include_examples),
                };
            }
        } catch {
            // ignore
        }
        return DEFAULT_CHAT_PREFERENCES;
    });

    const handlePreferenceChange = (key, value) => {
        setPreferences((prev) => {
            const next = { ...prev, [key]: value };
            try {
                localStorage.setItem(
                    getChatPreferencesStorageKey(courseId),
                    JSON.stringify(next)
                );
            } catch {
                // ignore
            }
            return next;
        });
    };

    // Chat session state and history operations
    const {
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
    } = useChatSession(courseId);

    // List of previous chat sessions for this course
    const {
        sessions,
        total: sessionCount,
        isLoading: isSessionsLoading,
        isError: isSessionsError,
        error: sessionsError,
        refetch: refetchSessions,
    } = useChatSessions(courseId);

    const [showMobileHistory, setShowMobileHistory] = useState(false);

    const handleSelectSession = async (targetSessionId) => {
        await loadSession(targetSessionId);
        setShowMobileHistory(false);
    };

    const handleNewChat = () => {
        newChat();
        setShowMobileHistory(false);
    };

    const [questionText, setQuestionText] = useState('');

    const handleSelectPrompt = (prompt) => {
        setQuestionText(prompt);
    };

    const handleSend = async (textToSend) => {
        return await sendMessage(textToSend, preferences);
    };

    return (
        <div className="ai-chat-workspace pb-3">
            {/* Mobile History Drawer (Offcanvas) */}
            <Offcanvas
                show={showMobileHistory}
                onHide={() => setShowMobileHistory(false)}
                placement="start"
                className="cm-chat-history-offcanvas"
            >
                <Offcanvas.Body className="p-0 h-100">
                    <ChatSessionList
                        sessions={sessions}
                        isLoading={isSessionsLoading}
                        isError={isSessionsError}
                        error={sessionsError}
                        refetch={refetchSessions}
                        activeSessionId={sessionId}
                        loadingSessionId={loadingSessionId}
                        onSelectSession={handleSelectSession}
                        onNewChat={handleNewChat}
                        onClose={() => setShowMobileHistory(false)}
                        isMobile={true}
                    />
                </Offcanvas.Body>
            </Offcanvas>

            {/* Unified Border-Bounded Chat Workspace Shell */}
            <div className="chat-shell">
                {/* Desktop Left Rail: Integrated History Sidebar */}
                <aside className="chat-history-sidebar d-none d-lg-flex" id="chat-history-sidebar">
                    <ChatSessionList
                        sessions={sessions}
                        isLoading={isSessionsLoading}
                        isError={isSessionsError}
                        error={sessionsError}
                        refetch={refetchSessions}
                        activeSessionId={sessionId}
                        loadingSessionId={loadingSessionId}
                        onSelectSession={handleSelectSession}
                        onNewChat={handleNewChat}
                        isMobile={false}
                    />
                </aside>

                {/* Right Main Pane: Header, Scrollable Canvas, Unified Bottom Dock */}
                <div className="chat-main-pane">
                    <ChatHeader
                        readyCount={readyCount}
                        hasMessages={messages.length > 0}
                        sessionCount={sessionCount}
                        activeSessionTitle={activeSession?.title || null}
                        onOpenMobileHistory={() => setShowMobileHistory(true)}
                        onNewChat={handleNewChat}
                    />

                    {isQuotaExhausted && (
                        <div className="cm-quota-banner cm-quota-banner--flush" role="status">
                            <i className="bi bi-info-circle-fill flex-shrink-0" aria-hidden="true" />
                            <span>
                                Daily AI limit reached (0 requests left today). Past conversations and citations remain accessible.
                            </span>
                        </div>
                    )}

                    <ChatMessageList
                        messages={messages}
                        isPending={isPending}
                        hasReadyDocs={isDocsLoading ? true : hasReady}
                        readyCount={readyCount}
                        courseId={courseId}
                        onSelectPrompt={handleSelectPrompt}
                        onRetry={retryLastMessage}
                        onRate={rateMessage}
                    />

                    <ChatComposer
                        value={questionText}
                        onChange={setQuestionText}
                        onSend={handleSend}
                        isPending={isPending}
                        hasReadyDocs={isDocsLoading ? true : hasReady}
                        isQuotaExhausted={isQuotaExhausted}
                        preferences={preferences}
                        onPreferenceChange={handlePreferenceChange}
                        courseCode={courseCode}
                    />
                </div>
            </div>
        </div>
    );
}
