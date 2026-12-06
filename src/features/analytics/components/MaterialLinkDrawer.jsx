import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import { z } from 'zod';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { COVERAGE_LEVELS } from '../constants';
import { useMaterialSuggestions } from '../hooks/useMaterialSuggestions';
import { useLinkMaterial } from '../hooks/useLinkMaterial';

const uuidSchema = z.string().trim().uuid('Enter a valid passage chunk UUID.');

function formatPageRange(item) {
    const start = item.page_start ?? item.page_number ?? null;
    const end = item.page_end ?? null;
    if (start == null) return 'Page —';
    if (end != null && end !== start) return `Pages ${start}–${end}`;
    return `Page ${start}`;
}

function getCoverageBannerMeta(level, count) {
    if (count === 0 || level === COVERAGE_LEVELS.NO_MATERIAL) {
        return {
            className: 'is-no-material',
            icon: 'bi-exclamation-triangle-fill',
            text: `No Material · ${count} linked passages`,
        };
    }
    if (count < 3 || level === COVERAGE_LEVELS.THIN) {
        return {
            className: 'is-thin',
            icon: 'bi-hourglass-split',
            text: `Thin Material · ${count} ${count === 1 ? 'linked passage' : 'linked passages'}`,
        };
    }
    return {
        className: 'is-enough',
        icon: 'bi-check-circle-fill',
        text: `Enough Material · ${count} linked passages`,
    };
}

/**
 * Right-hand slide-over drawer for linking lecture passages to a syllabus topic
 * using either AI semantic suggestions (method: 'ai') or manual selection (method: 'manual').
 */
export default function MaterialLinkDrawer({ courseId, topic, onClose }) {
    const topicId = topic?.id || null;
    const [drawerMode, setDrawerMode] = useState('ai');
    const [docFilter, setDocFilter] = useState('all');
    const [searchText, setSearchText] = useState('');
    const [manualChunkId, setManualChunkId] = useState('');
    const [manualError, setManualError] = useState('');
    const [linkingChunkId, setLinkingChunkId] = useState(null);
    const [linkedChunkIds, setLinkedChunkIds] = useState(() => new Set());

    useEffect(() => {
        setDrawerMode('ai');
        setDocFilter('all');
        setSearchText('');
        setManualChunkId('');
        setManualError('');
        setLinkingChunkId(null);
        setLinkedChunkIds(new Set());
    }, [topicId]);

    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
    } = useMaterialSuggestions(courseId, topicId, { limit: 20 });

    const linkMutation = useLinkMaterial(courseId, topicId);

    const suggestions = useMemo(
        () => (Array.isArray(data?.suggestions) ? data.suggestions : []),
        [data?.suggestions],
    );

    const documentOptions = useMemo(() => {
        const map = new Map();
        for (const item of suggestions) {
            if (item.document_id && !map.has(item.document_id)) {
                map.set(item.document_id, item.document_title || 'Course Document');
            }
        }
        return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
    }, [suggestions]);

    const filteredSuggestions = useMemo(() => {
        const needle = searchText.trim().toLowerCase();
        return suggestions.filter((item) => {
            if (docFilter !== 'all' && item.document_id !== docFilter) {
                return false;
            }
            if (!needle) return true;
            const title = (item.document_title || '').toLowerCase();
            const excerpt = (
                item.content_preview ||
                item.excerpt ||
                item.content ||
                item.text ||
                ''
            ).toLowerCase();
            return title.includes(needle) || excerpt.includes(needle);
        });
    }, [suggestions, docFilter, searchText]);

    const effectiveCount = (topic?.linkedCount ?? 0) + linkedChunkIds.size;
    const bannerMeta = getCoverageBannerMeta(topic?.coverageLevel, effectiveCount);

    const handleLinkSuggestion = async (item, method) => {
        if (!item?.chunk_id || linkedChunkIds.has(item.chunk_id)) return;
        setLinkingChunkId(item.chunk_id);
        try {
            await linkMutation.mutateAsync({
                chunk_id: item.chunk_id,
                method,
                similarity: method === 'ai' ? item.similarity : undefined,
            });
            setLinkedChunkIds((prev) => {
                const next = new Set(prev);
                next.add(item.chunk_id);
                return next;
            });
        } catch {
            // Error toast handled in useLinkMaterial
        } finally {
            setLinkingChunkId(null);
        }
    };

    const handleManualSubmit = async (e) => {
        e.preventDefault();
        setManualError('');
        const parsed = uuidSchema.safeParse(manualChunkId);
        if (!parsed.success) {
            setManualError(parsed.error.issues[0]?.message || 'Invalid UUID.');
            return;
        }
        const chunkId = parsed.data;
        setLinkingChunkId(chunkId);
        try {
            await linkMutation.mutateAsync({ chunk_id: chunkId, method: 'manual' });
            setLinkedChunkIds((prev) => {
                const next = new Set(prev);
                next.add(chunkId);
                return next;
            });
            setManualChunkId('');
        } catch {
            // Error toast handled in useLinkMaterial
        } finally {
            setLinkingChunkId(null);
        }
    };

    return (
        <Offcanvas
            show={Boolean(topic)}
            onHide={onClose}
            placement="end"
            className="insights-material-drawer"
            aria-labelledby="material-link-drawer-title"
        >
            <Offcanvas.Header className="insights-material-drawer__header">
                <div className="w-100">
                    <div className="d-flex align-items-center justify-content-between gap-2">
                        <span className="insights-evidence-drawer__eyebrow">
                            <i className="bi bi-link-45deg" aria-hidden="true" />
                            <span>LINK LEARNING MATERIAL</span>
                        </span>
                        <button
                            type="button"
                            className="insights-evidence-drawer__close"
                            aria-label="Close material linking drawer"
                            onClick={onClose}
                        >
                            <i className="bi bi-x-lg" aria-hidden="true" />
                        </button>
                    </div>

                    <h2
                        id="material-link-drawer-title"
                        className="insights-material-drawer__title"
                    >
                        {topic?.title || 'Topic Material'}
                    </h2>

                    <div className={`insights-material-banner ${bannerMeta.className}`}>
                        <i className={`bi ${bannerMeta.icon} flex-shrink-0`} aria-hidden="true" />
                        <span>{bannerMeta.text}</span>
                    </div>
                </div>
            </Offcanvas.Header>

            <div className="insights-material-drawer__switcher">
                <div className="insights-material-tabs" role="tablist" aria-label="Material linking mode">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={drawerMode === 'ai'}
                        className={`insights-material-tab ${drawerMode === 'ai' ? 'is-active' : ''}`}
                        onClick={() => setDrawerMode('ai')}
                    >
                        <i className="bi bi-stars" aria-hidden="true" />
                        <span>AI Suggestions</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={drawerMode === 'manual'}
                        className={`insights-material-tab ${drawerMode === 'manual' ? 'is-active' : ''}`}
                        onClick={() => setDrawerMode('manual')}
                    >
                        <i className="bi bi-pencil-square" aria-hidden="true" />
                        <span>Manual Pick</span>
                    </button>
                </div>
            </div>

            <Offcanvas.Body className="insights-material-drawer__body">
                {drawerMode === 'ai' ? (
                    <>
                        <p className="text-muted mb-3" style={{ fontSize: '0.78125rem', lineHeight: 1.45 }}>
                            Grounded passages from your verified course documents ranked by semantic similarity
                            {data?.threshold != null ? ` (\u2265 ${formatPercent(data.threshold * 100)})` : ''}.
                        </p>

                        {!isLoading && !isError && suggestions.length > 0 && (
                            <div className="d-flex flex-column gap-2 mb-3">
                                {documentOptions.length > 1 && (
                                    <select
                                        className="form-select form-select-sm"
                                        style={{ borderRadius: 8, height: 36, fontSize: '0.8125rem' }}
                                        value={docFilter}
                                        onChange={(e) => setDocFilter(e.target.value)}
                                        aria-label="Filter suggestions by document"
                                    >
                                        <option value="all">All Documents ({documentOptions.length})</option>
                                        {documentOptions.map((doc) => (
                                            <option key={doc.id} value={doc.id}>
                                                {doc.title}
                                            </option>
                                        ))}
                                    </select>
                                )}

                                <div className="paper-insights-search w-100">
                                    <i className="bi bi-search" aria-hidden="true" />
                                    <input
                                        type="search"
                                        className="form-control"
                                        placeholder="Filter passages..."
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                        aria-label="Filter suggested passages"
                                    />
                                </div>
                            </div>
                        )}

                        {isLoading && (
                            <div className="d-flex flex-column gap-3" aria-busy="true" aria-label="Loading material suggestions">
                                {[1, 2, 3].map((item) => (
                                    <div key={item} className="insights-material-card">
                                        <div className="placeholder-glow">
                                            <span className="placeholder col-4 rounded mb-2" />
                                            <span className="placeholder col-8 rounded mb-2" />
                                            <span className="placeholder col-12 rounded" style={{ height: 56 }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {!isLoading && isError && (
                            <ErrorState
                                title="Could not load passage suggestions"
                                message={getAiErrorMessage(error, 'Failed to fetch lecture passage suggestions for this topic.')}
                                onRetry={refetch}
                            />
                        )}

                        {!isLoading && !isError && suggestions.length === 0 && (
                            <EmptyState
                                icon="bi-file-earmark-text"
                                title="No matching passages found above similarity threshold"
                                message="Upload or process more lecture slides and notes for this course, or link a chunk ID manually."
                                action={
                                    <Link
                                        to={coursePath(courseId, COURSE_TAB.DOCUMENTS)}
                                        onClick={onClose}
                                        className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2"
                                    >
                                        <span>Go to Documents</span>
                                        <i className="bi bi-arrow-right" aria-hidden="true" />
                                    </Link>
                                }
                            />
                        )}

                        {!isLoading && !isError && suggestions.length > 0 && filteredSuggestions.length === 0 && (
                            <EmptyState
                                icon="bi-funnel"
                                title="No passages match your filter"
                                message="Clear the document or keyword filter to see all ranked suggestions."
                            />
                        )}

                        {!isLoading && !isError && filteredSuggestions.length > 0 && (
                            <div className="d-flex flex-column gap-3">
                                {filteredSuggestions.map((item, idx) => {
                                    const isLinked = linkedChunkIds.has(item.chunk_id);
                                    const isThisLinking = linkingChunkId === item.chunk_id;
                                    const excerpt =
                                        item.content_preview ||
                                        item.excerpt ||
                                        item.content ||
                                        item.text ||
                                        'Passage preview unavailable.';

                                    return (
                                        <article key={item.chunk_id || idx} className="insights-material-card">
                                            <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                                                <span className="insights-material-match-pill">
                                                    <i className="bi bi-stars" aria-hidden="true" />
                                                    <span>
                                                        {item.similarity != null
                                                            ? `${formatPercent(Number(item.similarity) * 100, { decimals: 0 })} Match`
                                                            : 'Suggested'}
                                                    </span>
                                                </span>
                                                <span className="text-muted fw-semibold" style={{ fontSize: '0.71875rem' }}>
                                                    Rank #{idx + 1}
                                                </span>
                                            </div>

                                            <div className="mb-2">
                                                <div className="d-flex align-items-center gap-1.5 fw-bold text-dark" style={{ fontSize: '0.84375rem' }}>
                                                    <i className="bi bi-file-earmark-pdf text-primary flex-shrink-0" aria-hidden="true" />
                                                    <span className="text-truncate">
                                                        {item.document_title || 'Lecture Document'}
                                                    </span>
                                                </div>
                                                <div className="text-muted mt-0.5" style={{ fontSize: '0.75rem' }}>
                                                    {formatPageRange(item)}
                                                </div>
                                            </div>

                                            <div className="insights-material-excerpt">
                                                {excerpt}
                                            </div>

                                            <button
                                                type="button"
                                                disabled={isLinked || isThisLinking}
                                                className={`insights-material-link-btn ${isLinked ? 'is-linked' : 'is-primary'}`}
                                                onClick={() => handleLinkSuggestion(item, 'ai')}
                                            >
                                                {isThisLinking ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                                        <span>Linking...</span>
                                                    </>
                                                ) : isLinked ? (
                                                    <>
                                                        <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                                        <span>Material Linked</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-link-45deg" aria-hidden="true" />
                                                        <span>Link This Material</span>
                                                    </>
                                                )}
                                            </button>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="d-flex flex-column gap-3">
                        <div className="insights-material-card">
                            <h3 className="h6 fw-bold text-dark mb-1" style={{ fontSize: '0.875rem' }}>
                                Link by Passage Chunk ID
                            </h3>
                            <p className="text-muted mb-3" style={{ fontSize: '0.78125rem', lineHeight: 1.45 }}>
                                Manual linking attaches a specific passage directly to this topic without an AI similarity score.
                            </p>

                            <form onSubmit={handleManualSubmit} noValidate>
                                <label htmlFor="manual-chunk-id-input" className="form-label text-xs fw-semibold text-dark">
                                    Passage Chunk UUID
                                </label>
                                <input
                                    id="manual-chunk-id-input"
                                    type="text"
                                    className={`form-control mb-2 ${manualError ? 'is-invalid' : ''}`}
                                    style={{ height: 38, borderRadius: 8, fontSize: '0.8125rem' }}
                                    placeholder="Enter passage chunk ID (UUID)..."
                                    value={manualChunkId}
                                    onChange={(e) => {
                                        setManualChunkId(e.target.value);
                                        if (manualError) setManualError('');
                                    }}
                                />
                                {manualError && (
                                    <div className="invalid-feedback d-block mb-2">{manualError}</div>
                                )}

                                <button
                                    type="submit"
                                    disabled={Boolean(linkingChunkId)}
                                    className="insights-material-link-btn is-primary"
                                >
                                    {linkingChunkId && linkingChunkId === manualChunkId.trim() ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                            <span>Linking...</span>
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-link-45deg" aria-hidden="true" />
                                            <span>Link Chunk Manually</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                        {suggestions.length > 0 && (
                            <div>
                                <div className="text-muted fw-bold text-uppercase mb-2" style={{ fontSize: '0.6875rem', letterSpacing: '0.05em' }}>
                                    Or pick from loaded course passages
                                </div>
                                <div className="d-flex flex-column gap-2">
                                    {suggestions.map((item, idx) => {
                                        const isLinked = linkedChunkIds.has(item.chunk_id);
                                        const isThisLinking = linkingChunkId === item.chunk_id;
                                        return (
                                            <div key={item.chunk_id || idx} className="insights-material-card">
                                                <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.8125rem' }}>
                                                    {item.document_title || 'Lecture Document'}
                                                </div>
                                                <div className="text-muted mb-2" style={{ fontSize: '0.72rem' }}>
                                                    {formatPageRange(item)}
                                                </div>
                                                <button
                                                    type="button"
                                                    disabled={isLinked || isThisLinking}
                                                    className={`insights-material-link-btn ${isLinked ? 'is-linked' : 'is-secondary'}`}
                                                    onClick={() => handleLinkSuggestion(item, 'manual')}
                                                >
                                                    {isLinked ? (
                                                        <>
                                                            <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                                            <span>Material Linked</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="bi bi-plus-lg" aria-hidden="true" />
                                                            <span>Link Manually</span>
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Offcanvas.Body>

            <div className="insights-material-drawer__footer">
                <span className="text-muted d-inline-flex align-items-center gap-1.5" style={{ fontSize: '0.75rem' }}>
                    <i className="bi bi-stars text-primary" aria-hidden="true" />
                    <span>Linked passages enrich AI Chat &amp; Practice.</span>
                </span>
                <button
                    type="button"
                    className="insights-material-done-btn"
                    onClick={onClose}
                >
                    Done
                </button>
            </div>
        </Offcanvas>
    );
}
