import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useReadyDocuments } from '@/features/documents/hooks/useReadyDocuments';
import { useCourse } from '@/features/courses/hooks/useCourse';
import { useChatSession } from '../hooks/useChatSession';
import { DEFAULT_CHAT_PREFERENCES } from '../constants';
import { getChatPreferencesStorageKey } from '@/constants/storageKeys';
import ChatHeader from '../components/ChatHeader';
import ChatMessageList from '../components/ChatMessageList';
import ChatComposer from '../components/ChatComposer';

/**
 * AIChatPage - Main course AI Assistant Workspace.
 * Grounded strictly in uploaded course documents with cited sources,
 * answer depth & style preferences, and evidence rating controls.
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

    // Chat session state
    const {
        messages,
        isPending,
        sendMessage,
        newChat,
        retryLastMessage,
        rateMessage,
    } = useChatSession(courseId);

    const [questionText, setQuestionText] = useState('');

    const handleSelectPrompt = (prompt) => {
        setQuestionText(prompt);
    };

    const handleSend = async (textToSend) => {
        return await sendMessage(textToSend, preferences);
    };

    return (
        <div className="ai-chat-workspace pb-4">
            <div className="chat-workspace-card">
                {/* 1. Header */}
                <ChatHeader
                    readyCount={readyCount}
                    hasMessages={messages.length > 0}
                    onNewChat={newChat}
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
    );
}
