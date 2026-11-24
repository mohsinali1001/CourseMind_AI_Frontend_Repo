import { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';
import ChatLoading from './ChatLoading';
import ChatEmptyState from './ChatEmptyState';

/**
 * ChatMessageList - Scrollable conversation list container.
 * Auto-scrolls to the newest message when updated, or renders a centered non-scrolling empty board.
 */
export default function ChatMessageList({
    messages = [],
    isPending = false,
    hasReadyDocs = false,
    readyCount = 0,
    courseId,
    onSelectPrompt,
    onRetry,
    onRate,
}) {
    const bottomRef = useRef(null);

    // Auto-scroll on new messages or loading state change
    useEffect(() => {
        if (messages.length > 0 || isPending) {
            bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages.length, isPending]);

    // Clean, non-scrolling empty state
    if (messages.length === 0) {
        return (
            <div className="chat-empty-wrapper">
                <ChatEmptyState
                    courseId={courseId}
                    hasReadyDocs={hasReadyDocs}
                    readyCount={readyCount}
                    onSelectPrompt={onSelectPrompt}
                />
            </div>
        );
    }

    return (
        <div className="chat-scroll-area">
            <div className="chat-messages-container mx-auto" style={{ maxWidth: 840 }}>
                {messages.map((message) => (
                    <ChatMessage
                        key={message.id}
                        message={message}
                        courseId={courseId}
                        onRetry={onRetry}
                        onRate={onRate}
                    />
                ))}

                {isPending && <ChatLoading />}

                <div ref={bottomRef} style={{ height: 1 }} />
            </div>
        </div>
    );
}
