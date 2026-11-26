import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import TopicPrerequisites from './TopicPrerequisites';
import TopicLearningPathModal from './TopicLearningPathModal';
import TopicSubtreeModal from './TopicSubtreeModal';
import ConfidenceBadge from '@/components/shared/ConfidenceBadge';
import ExtractionBadge from '@/components/shared/ExtractionBadge';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { useToggleReviewed } from '../hooks/useTopicMutations';

/**
 * TopicDetailsPanel — right panel showing details and verification controls for the selected topic.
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
            <div className="syllabus-details-card syllabus-details-card--empty">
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

    // Source document name resolution
    const sourceDoc = topic.source_document_id
        ? documents.find((d) => d.id === topic.source_document_id)
        : null;
    const sourceDocTitle = sourceDoc?.title || sourceDoc?.original_filename;

    const pageCitation =
        topic.source_page_start != null
            ? `p. ${topic.source_page_start}${
                  topic.source_page_end != null &&
                  topic.source_page_end !== topic.source_page_start
                      ? `–${topic.source_page_end}`
                      : ''
              }`
            : null;

    // Prerequisite topic names for quick chips
    const directPrereqIds = prerequisites
        .filter((edge) => edge.topic_id === topic.id)
        .map((edge) => edge.prerequisite_topic_id);
    const directPrereqs = topics.filter((t) => directPrereqIds.includes(t.id));

    const addedDateText = topic.created_at
        ? new Date(topic.created_at).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
          })
        : '—';

    const handleConfirm = () => {
        if (!topic.reviewed) {
            toggleReviewed.mutate({ id: topic.id, reviewed: true });
        }
    };

    const handleReconsider = () => {
        toggleReviewed.mutate({ id: topic.id, reviewed: false });
    };

    return (
        <div className="syllabus-details-card">
            {/* Header */}
            <div className="syllabus-details-card__header">
                {/* Breadcrumb */}
                {breadcrumb.length > 0 && (
                    <nav aria-label="Topic hierarchy" className="mb-2">
                        <ol className="breadcrumb breadcrumb-sm mb-0" style={{ fontSize: '0.72rem' }}>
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

                {/* Top Row: Status + Origin + Confidence (left) & Edit/Delete (right with 8px gap) */}
                <div className="syllabus-details-card__top-row">
                    <div className="d-flex flex-wrap align-items-center gap-2 min-w-0">
                        {topic.reviewed ? (
                            <span className="syllabus-status-pill is-verified">
                                <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                <span>Verified</span>
                            </span>
                        ) : (
                            <span className="syllabus-status-pill is-pending">
                                <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />
                                <span>Needs Review</span>
                            </span>
                        )}

                        <ExtractionBadge origin={topic.origin} size="sm" />

                        {(topic.extraction_confidence != null || topic.confidence != null) && (
                            <ConfidenceBadge
                                confidence={topic.extraction_confidence ?? topic.confidence}
                                showPercentageFirst
                            />
                        )}
                    </div>

                    <div className="syllabus-details-card__icon-actions">
                        <button
                            type="button"
                            className="syllabus-icon-btn"
                            onClick={() => onEdit?.(topic)}
                            aria-label="Edit topic"
                            title="Edit topic details"
                        >
                            <i className="bi bi-pencil" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            className="syllabus-icon-btn text-danger"
                            onClick={() => onDelete?.(topic)}
                            aria-label="Delete topic"
                            title="Delete topic"
                        >
                            <i className="bi bi-trash3" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {/* Topic Title */}
                <h2 className="syllabus-details-card__title">{topic.title}</h2>

                {/* Source Citation Pill */}
                {(sourceDocTitle || pageCitation) && (
                    <div className="syllabus-source-pill" title={sourceDocTitle || undefined}>
                        <i className="bi bi-file-earmark-text" aria-hidden="true" />
                        <span>
                            {sourceDocTitle ? `${sourceDocTitle}` : 'Source Document'}
                            {pageCitation ? ` • ${pageCitation}` : ''}
                        </span>
                    </div>
                )}
            </div>

            {/* Body */}
            <div className="syllabus-details-card__body">
                {/* Synthesized Scope */}
                <section className="syllabus-scope-box">
                    <div className="syllabus-section-eyebrow">Synthesized Scope</div>
                    {topic.description ? (
                        <div className="text-dark text-sm" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                            {topic.description}
                        </div>
                    ) : (
                        <div className="text-secondary text-sm fst-italic">
                            No scope description synthesized for this topic yet.
                        </div>
                    )}
                </section>

                {/* 2-Column Summary Row: Identified Prerequisites & Unit Placement */}
                <div className="syllabus-summary-grid">
                    <div className="syllabus-summary-box">
                        <div className="syllabus-section-eyebrow">Identified Prerequisites</div>
                        {directPrereqs.length > 0 ? (
                            <div className="d-flex flex-wrap gap-1.5">
                                {directPrereqs.map((prereq) => (
                                    <span
                                        key={prereq.id}
                                        className="badge bg-white text-dark border d-inline-flex align-items-center gap-1.5 py-1 px-2 text-xs fw-medium"
                                    >
                                        <i className="bi bi-arrow-left text-muted" aria-hidden="true" />
                                        <span>{prereq.title}</span>
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <span className="text-secondary text-xs fst-italic">None identified</span>
                        )}
                    </div>

                    <div className="syllabus-summary-box">
                        <div className="syllabus-section-eyebrow">Unit Placement</div>
                        <div className="text-xs text-dark d-flex flex-column gap-1">
                            <div>
                                <span className="text-secondary me-1">Parent:</span>
                                <span className="fw-semibold">
                                    {parentTopic ? parentTopic.title : 'Root Level'}
                                </span>
                            </div>
                            <div>
                                <span className="text-secondary me-1">Sub-topics:</span>
                                <span className="fw-semibold">
                                    {childCount} {childCount === 1 ? 'direct child' : 'direct children'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3-Column Metadata & Origin Strip */}
                <section>
                    <div className="syllabus-section-eyebrow">Metadata &amp; Origin</div>
                    <div className="syllabus-metadata-grid">
                        <div className="syllabus-metadata-tile">
                            <div className="syllabus-metadata-tile__label">Origin</div>
                            <div>
                                <ExtractionBadge origin={topic.origin} size="sm" />
                            </div>
                        </div>
                        <div className="syllabus-metadata-tile">
                            <div className="syllabus-metadata-tile__label">Position</div>
                            <div className="syllabus-metadata-tile__value">
                                #{topic.position ?? 0}
                            </div>
                        </div>
                        <div className="syllabus-metadata-tile">
                            <div className="syllabus-metadata-tile__label">Added / Extracted</div>
                            <div className="syllabus-metadata-tile__value text-nowrap">
                                {addedDateText}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Interactive Prerequisites Manager */}
                <section className="syllabus-prereq-card">
                    <div className="syllabus-section-eyebrow mb-3">Prerequisite Management</div>
                    <TopicPrerequisites
                        courseId={courseId}
                        selectedTopic={topic}
                        topics={topics}
                        prerequisites={prerequisites}
                    />
                </section>

                {/* Unclipped Learning Paths & Subtree */}
                <section>
                    <div className="d-flex align-items-center justify-content-between gap-2 mb-2.5">
                        <span className="syllabus-section-eyebrow mb-0">
                            Learning Paths &amp; Subtree
                        </span>
                        <span className="badge badge-soft-primary text-2xs rounded-pill px-2 py-0.5 d-inline-flex align-items-center gap-1">
                            <i className="bi bi-stars" aria-hidden="true" />
                            <span>AI Agents</span>
                        </span>
                    </div>
                    <div className="syllabus-agent-actions-grid">
                        <button
                            type="button"
                            className="syllabus-agent-btn"
                            onClick={() => setIsLearningPathOpen(true)}
                            title="View prerequisite learning path computed by Breadth-First Search"
                        >
                            <span className="syllabus-agent-btn__icon is-primary" aria-hidden="true">
                                <i className="bi bi-signpost-2" />
                            </span>
                            <div className="min-w-0 flex-grow-1">
                                <span className="fw-semibold text-dark text-xs d-block">
                                    Prerequisite Path (BFS)
                                </span>
                                <span className="text-secondary text-2xs d-block text-truncate">
                                    Foundational sequence
                                </span>
                            </div>
                            <i className="bi bi-chevron-right text-muted text-xs flex-shrink-0" aria-hidden="true" />
                        </button>

                        <button
                            type="button"
                            className="syllabus-agent-btn"
                            onClick={() => setIsSubtreeOpen(true)}
                            title="View entire descendant topic subtree computed by Depth-First Search"
                        >
                            <span className="syllabus-agent-btn__icon is-info" aria-hidden="true">
                                <i className="bi bi-diagram-3" />
                            </span>
                            <div className="min-w-0 flex-grow-1">
                                <span className="fw-semibold text-dark text-xs d-block">
                                    Topic Subtree (DFS)
                                </span>
                                <span className="text-secondary text-2xs d-block text-truncate">
                                    Full unit hierarchy
                                </span>
                            </div>
                            <i className="bi bi-chevron-right text-muted text-xs flex-shrink-0" aria-hidden="true" />
                        </button>

                        <button
                            type="button"
                            className="syllabus-agent-btn is-practice"
                            onClick={() =>
                                navigate(
                                    `${coursePath(courseId, COURSE_TAB.PRACTICE)}?mode=branch&topic=${topic.id}`
                                )
                            }
                            title="Start a Depth-First Search practice session across this topic and its subtopics"
                        >
                            <span className="syllabus-agent-btn__icon is-purple" aria-hidden="true">
                                <i className="bi bi-play-circle-fill" />
                            </span>
                            <div className="min-w-0 flex-grow-1">
                                <span className="fw-semibold text-dark text-xs d-block">
                                    Practise this branch
                                </span>
                                <span className="text-secondary text-2xs d-block text-truncate">
                                    DFS drill across this topic and subtopics
                                </span>
                            </div>
                            <i className="bi bi-chevron-right text-muted text-xs flex-shrink-0" aria-hidden="true" />
                        </button>
                    </div>
                </section>
            </div>

            {/* Confirmation Footer Bar */}
            <div
                className={`syllabus-details-card__footer ${
                    topic.reviewed ? 'is-verified' : 'is-pending'
                }`}
            >
                <p className="text-secondary text-xs mb-0" style={{ maxWidth: 360 }}>
                    Confirming verifies topic scope for personalized drills and readiness scores.
                </p>
                <div className="d-flex flex-wrap align-items-center gap-2 flex-shrink-0">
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
                                    <i className="bi bi-check-circle-fill text-success" aria-hidden="true" />
                                    <span>Verified ✓</span>
                                </>
                            )}
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="syllabus-confirm-btn"
                            onClick={handleConfirm}
                            disabled={toggleReviewed.isPending}
                            title="Confirm and verify this topic"
                        >
                            {toggleReviewed.isPending ? (
                                <span className="spinner-border spinner-border-sm" style={{ width: 14, height: 14, borderWidth: 1.5 }} />
                            ) : (
                                <>
                                    <i className="bi bi-check-lg" aria-hidden="true" />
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
