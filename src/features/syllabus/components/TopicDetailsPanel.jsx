import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import TopicPrerequisites from './TopicPrerequisites';
import TopicLearningPathModal from './TopicLearningPathModal';
import TopicSubtreeModal from './TopicSubtreeModal';
import ConfidenceBadge from '@/components/shared/ConfidenceBadge';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { useToggleReviewed } from '../hooks/useTopicMutations';

/**
 * TopicDetailsPanel — right panel showing details and verification controls for the selected topic.
 *
 * Props:
 *  courseId      string
 *  topic         flat topic object | null
 *  topics        flat topic array
 *  prerequisites flat edge array
 *  documents     array of documents (for resolving source document title)
 *  onEdit        (topic) => void
 *  onDelete      (topic) => void
 */
export default function TopicDetailsPanel({
    courseId,
    topic,
    topics = [],
    prerequisites = [],
    documents = [],
    onEdit,
    onDelete,
}) {
    const navigate = useNavigate();
    const [isLearningPathOpen, setIsLearningPathOpen] = useState(false);
    const [isSubtreeOpen, setIsSubtreeOpen] = useState(false);
    const toggleReviewed = useToggleReviewed(courseId);

    if (!topic) {
        return (
            <div className="card border-0 shadow-sm rounded-4 h-100 d-flex align-items-center justify-content-center p-4">
                <div className="text-center text-secondary">
                    <div
                        className="badge-soft-neutral rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                        style={{ width: 56, height: 56 }}
                    >
                        <i className="bi bi-cursor-text fs-4 text-secondary" aria-hidden="true" />
                    </div>
                    <p className="text-sm mb-0">Select a topic from the curriculum to view details.</p>
                </div>
            </div>
        );
    }

    // Build breadcrumb path: walk up parent chain
    const breadcrumb = [];
    let current = topic;
    while (current.parent_topic_id) {
        const parent = topics.find((t) => t.id === current.parent_topic_id);
        if (!parent) break;
        breadcrumb.unshift(parent);
        current = parent;
    }

    const parentTopic = topic.parent_topic_id
        ? topics.find((t) => t.id === topic.parent_topic_id) ?? null
        : null;

    const childCount = topics.filter((t) => t.parent_topic_id === topic.id).length;
    const isAiExtracted = topic.origin === 'ai' || topic.origin === 'ai_extracted';

    // Source document name resolution
    const sourceDoc = topic.source_document_id
        ? documents.find((d) => d.id === topic.source_document_id)
        : null;
    const sourceDocTitle = sourceDoc?.title || sourceDoc?.original_filename;

    const pageCitation = topic.source_page_start != null
        ? `p. ${topic.source_page_start}${topic.source_page_end != null && topic.source_page_end !== topic.source_page_start ? `–${topic.source_page_end}` : ''}`
        : null;

    // Prerequisite topic names for quick chips
    const directPrereqIds = prerequisites
        .filter((edge) => edge.topic_id === topic.id)
        .map((edge) => edge.prerequisite_topic_id);
    const directPrereqs = topics.filter((t) => directPrereqIds.includes(t.id));

    const handleConfirm = () => {
        if (!topic.reviewed) {
            toggleReviewed.mutate({ id: topic.id, reviewed: true });
        }
    };

    const handleReconsider = () => {
        toggleReviewed.mutate({ id: topic.id, reviewed: false });
    };

    return (
        <div className="card border-0 shadow-sm rounded-4 h-100 d-flex flex-column overflow-hidden">
            {/* Header */}
            <div className="p-3.5 border-bottom bg-white">
                {/* Breadcrumb */}
                {breadcrumb.length > 0 && (
                    <nav aria-label="Topic hierarchy" className="mb-2">
                        <ol className="breadcrumb breadcrumb-sm mb-0" style={{ fontSize: '0.7rem' }}>
                            {breadcrumb.map((crumb) => (
                                <li key={crumb.id} className="breadcrumb-item text-muted">
                                    {crumb.title}
                                </li>
                            ))}
                            <li className="breadcrumb-item active text-dark fw-semibold">
                                {topic.title}
                            </li>
                        </ol>
                    </nav>
                )}

                {/* Status Badges Row (Needs Review, Source, Confidence) */}
                <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                    {topic.reviewed ? (
                        <span className="badge badge-soft-success border border-success-subtle text-2xs fw-bold px-2 py-0.5 text-uppercase d-inline-flex align-items-center gap-1">
                            <i className="bi bi-check-circle-fill" aria-hidden="true" />
                            Verified
                        </span>
                    ) : (
                        <span className="badge badge-soft-warning border border-warning-subtle text-2xs fw-bold px-2 py-0.5 text-uppercase">
                            Needs Review
                        </span>
                    )}

                    {(sourceDocTitle || pageCitation) && (
                        <>
                            <span className="text-muted text-2xs">•</span>
                            <span className="text-secondary text-2xs d-inline-flex align-items-center gap-1" title={sourceDocTitle}>
                                <i className="bi bi-file-earmark-text" aria-hidden="true" />
                                <span>
                                    Source: {sourceDocTitle ? `${sourceDocTitle} ` : ''}
                                    {pageCitation ? `• ${pageCitation}` : ''}
                                </span>
                            </span>
                        </>
                    )}

                    {(topic.extraction_confidence != null || topic.confidence != null) && (
                        <>
                            <span className="text-muted text-2xs">•</span>
                            <ConfidenceBadge
                                confidence={topic.extraction_confidence ?? topic.confidence}
                                showPercentageFirst
                            />
                        </>
                    )}
                </div>

                <div className="d-flex align-items-start justify-content-between gap-3">
                    <h2 className="h5 fw-bold text-dark mb-0 flex-grow-1" style={{ lineHeight: 1.35 }}>
                        {topic.title}
                    </h2>
                    <div className="d-flex gap-1.5 flex-shrink-0">
                        <Button
                            variant="white"
                            size="sm"
                            className="px-2 py-1"
                            onClick={() => onEdit?.(topic)}
                            aria-label="Edit topic"
                            title="Edit topic details"
                        >
                            <i className="bi bi-pencil" style={{ fontSize: '0.75rem' }} aria-hidden="true" />
                        </Button>
                        <Button
                            variant="white"
                            size="sm"
                            className="px-2 py-1 text-danger"
                            onClick={() => onDelete?.(topic)}
                            aria-label="Delete topic"
                            title="Delete topic"
                        >
                            <i className="bi bi-trash3" style={{ fontSize: '0.75rem' }} aria-hidden="true" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Body — scrollable */}
            <div className="flex-grow-1 overflow-y-auto p-3.5 space-y-4" style={{ minHeight: 0 }}>
                {/* Synthesized Scope */}
                <section className="mb-4">
                    <div className="label-sm text-muted fw-bold text-uppercase mb-1.5" style={{ fontSize: '0.6875rem', letterSpacing: '0.04em' }}>
                        Synthesized Scope
                    </div>
                    {topic.description ? (
                        <div
                            className="p-3.5 rounded-3 bg-light border text-dark text-sm"
                            style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}
                        >
                            {topic.description}
                        </div>
                    ) : (
                        <div className="p-3 rounded-3 bg-light border text-secondary text-sm fst-italic">
                            No scope description synthesized for this topic yet.
                        </div>
                    )}
                </section>

                {/* Identified Prerequisites & Hierarchy */}
                <div className="row g-3 mb-4">
                    <div className="col-12 col-md-6">
                        <div className="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                            <span className="label-sm text-muted fw-bold text-uppercase d-block mb-2" style={{ fontSize: '0.6875rem', letterSpacing: '0.04em' }}>
                                Identified Prerequisites
                            </span>
                            {directPrereqs.length > 0 ? (
                                <div className="d-flex flex-wrap gap-1.5">
                                    {directPrereqs.map((prereq) => (
                                        <span
                                            key={prereq.id}
                                            className="badge bg-white text-dark border d-inline-flex align-items-center gap-1.5 py-1.5 px-2.5 text-xs fw-medium shadow-2xs"
                                        >
                                            <i className="bi bi-arrow-left text-muted" aria-hidden="true" />
                                            {prereq.title}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <span className="text-secondary text-xs fst-italic">None identified</span>
                            )}
                        </div>
                    </div>

                    <div className="col-12 col-md-6">
                        <div className="p-3 rounded-3 border bg-light bg-opacity-50 h-100">
                            <span className="label-sm text-muted fw-bold text-uppercase d-block mb-2" style={{ fontSize: '0.6875rem', letterSpacing: '0.04em' }}>
                                Unit Placement
                            </span>
                            <div className="text-xs text-dark space-y-1">
                                <div>
                                    <span className="text-muted me-1">Parent:</span>
                                    <span className="fw-medium">{parentTopic ? parentTopic.title : 'Root Level'}</span>
                                </div>
                                <div>
                                    <span className="text-muted me-1">Sub-topics:</span>
                                    <span className="fw-medium">{childCount} direct children</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Details dl */}
                <section className="mb-4">
                    <div className="label-sm text-muted fw-bold text-uppercase mb-2" style={{ fontSize: '0.6875rem', letterSpacing: '0.04em' }}>
                        Metadata & Origin
                    </div>
                    <dl className="row row-cols-2 g-2 mb-0" style={{ fontSize: '0.8rem' }}>
                        <div className="col">
                            <dt className="fw-normal text-muted text-xs mb-0.5">Origin</dt>
                            <dd className="mb-0">
                                {isAiExtracted ? (
                                    <span className="cm-ai-chip">
                                        <i className="bi bi-stars me-1" aria-hidden="true" />
                                        AI Extracted
                                    </span>
                                ) : (
                                    <span className="badge badge-soft-neutral text-secondary">Manual</span>
                                )}
                            </dd>
                        </div>

                        <div className="col">
                            <dt className="fw-normal text-muted text-xs mb-0.5">Position</dt>
                            <dd className="mb-0 text-dark fw-medium">{topic.position ?? 0}</dd>
                        </div>

                        {pageCitation && (
                            <div className="col">
                                <dt className="fw-normal text-muted text-xs mb-0.5">Source Pages</dt>
                                <dd className="mb-0 text-dark font-monospace">{pageCitation}</dd>
                            </div>
                        )}

                        {topic.created_at && (
                            <div className="col">
                                <dt className="fw-normal text-muted text-xs mb-0.5">Extracted / Added</dt>
                                <dd className="mb-0 text-dark">
                                    {new Date(topic.created_at).toLocaleDateString(undefined, {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                    })}
                                </dd>
                            </div>
                        )}
                    </dl>
                </section>

                {/* AI Learning Tools (Stage 8C) */}
                <section className="mb-4">
                    <div className="label-sm text-muted mb-2 d-flex align-items-center justify-content-between">
                        <span className="fw-bold text-uppercase" style={{ fontSize: '0.6875rem', letterSpacing: '0.04em' }}>
                            Learning Paths & Subtree
                        </span>
                        <span className="badge badge-soft-primary text-2xs rounded-pill px-2 py-0.5">
                            <i className="bi bi-stars me-1" aria-hidden="true" />
                            AI Agents
                        </span>
                    </div>
                    <div className="d-flex flex-column gap-2">
                        <button
                            type="button"
                            className="btn btn-sm btn-white border border-light-subtle d-flex align-items-center justify-content-between text-start p-2.5 rounded-3 shadow-2xs hover-shadow-xs transition-all w-100"
                            onClick={() => setIsLearningPathOpen(true)}
                            title="View prerequisite learning path computed by Breadth-First Search"
                        >
                            <div className="d-flex align-items-center gap-2.5">
                                <span className="badge badge-soft-primary rounded-circle p-1.5 d-inline-flex align-items-center justify-content-center" style={{ width: 28, height: 28 }}>
                                    <i className="bi bi-signpost-2 text-primary" aria-hidden="true" />
                                </span>
                                <div>
                                    <span className="fw-semibold text-dark text-xs d-block">Prerequisite Path (BFS)</span>
                                    <span className="text-secondary text-2xs">Foundational sequence to master this topic</span>
                                </div>
                            </div>
                            <i className="bi bi-chevron-right text-muted text-xs" aria-hidden="true" />
                        </button>

                        <button
                            type="button"
                            className="btn btn-sm btn-white border border-light-subtle d-flex align-items-center justify-content-between text-start p-2.5 rounded-3 shadow-2xs hover-shadow-xs transition-all w-100"
                            onClick={() => setIsSubtreeOpen(true)}
                            title="View entire descendant topic subtree computed by Depth-First Search"
                        >
                            <div className="d-flex align-items-center gap-2.5">
                                <span className="badge badge-soft-info rounded-circle p-1.5 d-inline-flex align-items-center justify-content-center" style={{ width: 28, height: 28 }}>
                                    <i className="bi bi-diagram-3 text-info" aria-hidden="true" />
                                </span>
                                <div>
                                    <span className="fw-semibold text-dark text-xs d-block">Topic Subtree (DFS)</span>
                                    <span className="text-secondary text-2xs">Full unit hierarchy and sub-topics</span>
                                </div>
                            </div>
                            <i className="bi bi-chevron-right text-muted text-xs" aria-hidden="true" />
                        </button>

                        <button
                            type="button"
                            className="btn btn-sm btn-white border border-light-subtle d-flex align-items-center justify-content-between text-start p-2.5 rounded-3 shadow-2xs hover-shadow-xs transition-all w-100"
                            onClick={() =>
                                navigate(
                                    `${coursePath(courseId, COURSE_TAB.PRACTICE)}?mode=branch&topic=${topic.id}`
                                )
                            }
                            title="Start a Depth-First Search practice session across this topic and its subtopics"
                        >
                            <div className="d-flex align-items-center gap-2.5">
                                <span
                                    className="rounded-circle p-1.5 d-inline-flex align-items-center justify-content-center"
                                    style={{ width: 28, height: 28, backgroundColor: '#EADDFF', color: '#712AE2' }}
                                >
                                    <i className="bi bi-play-circle-fill" aria-hidden="true" />
                                </span>
                                <div>
                                    <span className="fw-semibold text-dark text-xs d-block">Practise this branch</span>
                                    <span className="text-secondary text-2xs">DFS drill across this topic and subtopics</span>
                                </div>
                            </div>
                            <i className="bi bi-chevron-right text-muted text-xs" aria-hidden="true" />
                        </button>
                    </div>
                </section>

                {/* Prerequisites management */}
                <section>
                    <div className="label-sm text-muted fw-bold text-uppercase mb-2" style={{ fontSize: '0.6875rem', letterSpacing: '0.04em' }}>
                        Prerequisite Management
                    </div>
                    <TopicPrerequisites
                        courseId={courseId}
                        selectedTopic={topic}
                        topics={topics}
                        prerequisites={prerequisites}
                    />
                </section>
            </div>

            {/* Action Area (Sticky Bottom Bar) */}
            <div className="p-3 border-top bg-white d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                <p className="text-secondary text-xs mb-0" style={{ maxWidth: 360 }}>
                    Confirming verifies topic scope for personalized drills and readiness scores.
                </p>
                <div className="d-flex align-items-center gap-2 shrink-0">
                    <Button
                        variant="white"
                        size="sm"
                        className="px-3 py-1.5 fw-semibold"
                        onClick={() => onEdit?.(topic)}
                    >
                        Edit Details
                    </Button>

                    {topic.reviewed ? (
                        <button
                            type="button"
                            className="btn btn-sm btn-outline-success px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 rounded-3"
                            onClick={handleReconsider}
                            disabled={toggleReviewed.isPending}
                            title="Click to mark topic as pending review"
                        >
                            {toggleReviewed.isPending ? (
                                <span className="spinner-border spinner-border-sm" style={{ width: 14, height: 14, borderWidth: 1.5 }} />
                            ) : (
                                <>
                                    <i className="bi bi-check-circle-fill text-success" />
                                    <span>Verified ✓</span>
                                </>
                            )}
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="btn btn-sm btn-primary px-4 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5 rounded-3 shadow-sm"
                            onClick={handleConfirm}
                            disabled={toggleReviewed.isPending}
                            title="Confirm and verify this topic"
                        >
                            {toggleReviewed.isPending ? (
                                <span className="spinner-border spinner-border-sm" style={{ width: 14, height: 14, borderWidth: 1.5 }} />
                            ) : (
                                <>
                                    <i className="bi bi-check-lg" />
                                    <span>Confirm Topic</span>
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>

            {/* Stage 8C Modals */}
            <TopicLearningPathModal
                show={isLearningPathOpen}
                onHide={() => setIsLearningPathOpen(false)}
                courseId={courseId}
                topic={topic}
            />
            <TopicSubtreeModal
                show={isSubtreeOpen}
                onHide={() => setIsSubtreeOpen(false)}
                courseId={courseId}
                topic={topic}
            />
        </div>
    );
}
