import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useReadyDocuments } from '@/features/documents/hooks/useReadyDocuments';
import { useChatSession } from '../hooks/useChatSession';
import ChatHeader from '../components/ChatHeader';
import ChatMessageList from '../components/ChatMessageList';
import ChatComposer from '../components/ChatComposer';

/**
 * AIChatPage - Main course AI Assistant Workspace.
 * Grounded strictly in uploaded course documents with cited sources.
 */
export default function AIChatPage() {
    const { courseId } = useParams();

    // Grounding documents check
    const { documents, hasReady, isLoading: isDocsLoading } = useReadyDocuments(courseId);
    const readyCount = documents.length;

    // Chat session state
    const {
        messages,
        isPending,
        sendMessage,
        newChat,
        retryLastMessage,
    } = useChatSession(courseId);

    const [questionText, setQuestionText] = useState('');

    const handleSelectPrompt = (prompt) => {
        setQuestionText(prompt);
    };

    const handleSend = async (textToSend) => {
        return await sendMessage(textToSend);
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
                />

                {/* 3. Message Composer */}
                <ChatComposer
                    value={questionText}
                    onChange={setQuestionText}
                    onSend={handleSend}
                    isPending={isPending}
                    hasReadyDocs={isDocsLoading ? true : hasReady}
                />
            </div>
        </div>
    );
}
