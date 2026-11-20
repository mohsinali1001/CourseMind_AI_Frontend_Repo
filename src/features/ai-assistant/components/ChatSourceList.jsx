import { useState } from 'react';
import ChatSourceCard from './ChatSourceCard';

/**
 * ChatSourceList - Displays the list of grounded citations returned by the AI service.
 */
export default function ChatSourceList({ sources = [], highlightedRank = null }) {
    const [isCollapsed, setIsCollapsed] = useState(false);

    if (!sources || sources.length === 0) return null;

    return (
        <div className="mt-3 pt-2.5 border-top border-light-subtle chat-sources-section">
            <div className="d-flex align-items-center justify-content-between mb-2">
                <button
                    type="button"
                    className="btn btn-link btn-xs p-0 text-dark fw-bold text-decoration-none d-inline-flex align-items-center gap-1.5"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    aria-expanded={!isCollapsed}
                >
                    <i className="bi bi-journal-bookmark-fill text-primary" aria-hidden="true" />
                    <span>
                        Verified Course Sources ({sources.length})
                    </span>
                    <i
                        className={`bi bi-chevron-${isCollapsed ? 'down' : 'up'} text-muted ms-1`}
                        aria-hidden="true"
                    />
                </button>
                <span className="text-2xs text-muted">
                    Ranked by semantic relevance
                </span>
            </div>

            {!isCollapsed && (
                <div className="d-flex flex-column gap-2 mt-2">
                    {sources.map((source) => (
                        <ChatSourceCard
                            key={source.chunk_id || `source-${source.rank}`}
                            source={source}
                            isHighlighted={highlightedRank === source.rank}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
