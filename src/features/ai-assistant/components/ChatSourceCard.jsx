import { useState } from 'react';
import toast from 'react-hot-toast';
import { documentService } from '@/features/documents/services/document.service';

/**
 * Renders an individual source citation card with rank, document title,
 * page range, similarity score, and expandable excerpt.
 */
export default function ChatSourceCard({ source, isHighlighted = false }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    const {
        rank,
        document_id: documentId,
        document_title: documentTitle = 'Course Document',
        page_start: pageStart,
        page_end: pageEnd,
        similarity,
        excerpt = '',
    } = source;

    const pageDisplay =
        pageStart && pageEnd
            ? pageStart === pageEnd
                ? `p. ${pageStart}`
                : `pp. ${pageStart}–${pageEnd}`
            : pageStart
            ? `p. ${pageStart}`
            : null;

    const similarityPct =
        similarity != null ? Math.round(Number(similarity) * 100) : null;

    const handleDownload = async () => {
        if (!documentId || isDownloading) return;
        setIsDownloading(true);
        try {
            const data = await documentService.getDownloadUrl(documentId);
            if (data?.url) {
                window.open(data.url, '_blank', 'noopener,noreferrer');
            } else {
                toast.error('Download link could not be generated.');
            }
        } catch {
            toast.error('Failed to open document. Please try again from Documents tab.');
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div
            id={`source-card-${rank}`}
            className={`card border shadow-2xs rounded-3 p-2.5 transition-all source-citation-card ${
                isHighlighted ? 'border-primary ring-2 ring-primary bg-primary bg-opacity-5' : 'bg-white border-light-subtle'
            }`}
        >
            {/* Header: Rank, Document Title, Page & Similarity */}
            <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-1.5">
                <div className="d-flex align-items-center gap-1.5 min-w-0">
                    <span className="badge badge-soft-primary rounded-pill text-2xs fw-bold px-2 py-0.5 flex-shrink-0">
                        [{rank}]
                    </span>
                    <i className="bi bi-file-earmark-pdf text-danger text-xs flex-shrink-0" aria-hidden="true" />
                    <span
                        className="fw-semibold text-dark text-xs text-truncate"
                        title={documentTitle}
                        style={{ maxWidth: 220 }}
                    >
                        {documentTitle}
                    </span>
                </div>

                <div className="d-flex align-items-center gap-1.5 flex-shrink-0 text-2xs text-muted">
                    {pageDisplay && (
                        <span className="badge badge-soft-neutral rounded-pill px-2 py-0.5 text-secondary">
                            {pageDisplay}
                        </span>
                    )}
                    {similarityPct != null && (
                        <span
                            className="badge badge-soft-info rounded-pill px-2 py-0.5"
                            title="Relevance similarity score"
                        >
                            {similarityPct}% match
                        </span>
                    )}
                    {documentId && (
                        <button
                            type="button"
                            className="btn btn-link btn-xs p-0 text-primary text-decoration-none d-inline-flex align-items-center gap-1"
                            onClick={handleDownload}
                            disabled={isDownloading}
                            title="Open original document"
                            aria-label={`Open ${documentTitle}`}
                        >
                            <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
                            <span>Open</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Excerpt Body */}
            {excerpt && (
                <div className="source-excerpt text-xs text-secondary bg-light rounded-2 p-2 mt-1">
                    <p
                        className={`mb-0 ${!isExpanded ? 'text-truncate-2' : ''}`}
                        style={{
                            lineHeight: 1.5,
                            wordBreak: 'break-word',
                        }}
                    >
                        "{excerpt}"
                    </p>
                    {excerpt.length > 150 && (
                        <button
                            type="button"
                            className="btn btn-link btn-xs p-0 text-primary text-decoration-none mt-1 fw-medium"
                            onClick={() => setIsExpanded(!isExpanded)}
                        >
                            {isExpanded ? 'Show less' : 'Show full passage'}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
