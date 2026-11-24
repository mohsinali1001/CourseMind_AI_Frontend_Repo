import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Offcanvas from 'react-bootstrap/Offcanvas';
import { useReadyDocuments } from '@/features/documents/hooks/useReadyDocuments';
import { useCourse } from '@/features/courses/hooks/useCourse';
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
 * Grounded strictly in uploaded course documents with cited sources,
 * answer depth & style preferences, evidence rating controls, and multi-session resume.
 */
export default function AIChatPage() {
    const { courseId } = useParams();

    // Course details for code display and persistence
    const { course } = useCourse(courseId);
    const courseCode = useMemo(() => course?.code || course?.title || 'CS-301', [course]);

    // Grounding documents check
    const { documents, hasReady, isLoading: isDocsLoading } = useReadyDocuments(courseId);
    const readyCount = documents.length;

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

    // Sidebar & Drawer responsive visibility
    const [showHistory, setShowHistory] = useState(true);
    const [showMobileHistory, setShowMobileHistory] = useState(false);

    const handleToggleHistory = () => {
        if (typeof window !== 'undefined' && window.innerWidth < 992) {
            setShowMobileHistory((prev) => !prev);
        } else {
            setShowHistory((prev) => !prev);
        }
    };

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
        <div className="ai-chat-workspace pb-4">
            {/* Mobile History Drawer (Offcanvas) */}
            <Offcanvas
                show={showMobileHistory}
                onHide={() => setShowMobileHistory(false)}
                placement="start"
                className="chat-history-offcanvas"
                style={{ maxWidth: '300px' }}
            >
                <Offcanvas.Body className="p-0 h-100">
                    <ChatSessionList
                        sessions={sessions}
                        total={sessionCount}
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

            {/* Main Chat Workspace Container */}
            <div className="chat-layout-container">
                {/* Desktop History Sidebar */}
                {showHistory && (
                    <aside className="chat-history-sidebar d-none d-lg-flex" id="chat-history-sidebar">
                        <ChatSessionList
                            sessions={sessions}
                            total={sessionCount}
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
                )}

                {/* Right Column: Active Conversation Card */}
                <div className="chat-workspace-card flex-grow-1 min-w-0">
                    {/* 1. Header */}
                    <ChatHeader
                        readyCount={readyCount}
                        hasMessages={messages.length > 0}
                        sessionCount={sessionCount}
                        activeSessionTitle={activeSession?.title || null}
                        isHistoryOpen={showHistory}
                        onToggleHistory={handleToggleHistory}
                        onNewChat={handleNewChat}
                    />

                    {/* 2. Message History / Empty State Area */}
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

                    {/* 3. Message Composer with ChatOptionsBar */}
                    <ChatComposer
                        value={questionText}
                        onChange={setQuestionText}
                        onSend={handleSend}
                        isPending={isPending}
                        hasReadyDocs={isDocsLoading ? true : hasReady}
                        preferences={preferences}
                        onPreferenceChange={handlePreferenceChange}
                        courseCode={courseCode}
                    />
                </div>
            </div>
        </div>
    );
}
