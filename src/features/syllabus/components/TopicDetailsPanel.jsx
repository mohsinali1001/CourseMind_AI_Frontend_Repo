import { useState } from 'react';
import Button from '@/components/ui/Button';
import TopicPrerequisites from './TopicPrerequisites';
import TopicLearningPathModal from './TopicLearningPathModal';
import TopicSubtreeModal from './TopicSubtreeModal';
import { useToggleReviewed } from '../hooks/useTopicMutations';

/**
 * TopicDetailsPanel — right panel showing details for the selected topic.
 *
 * Props:
 *  courseId      string
 *  topic         flat topic object | null
 *  topics        flat topic array
 *  prerequisites flat edge array
 *  onEdit        (topic) => void
 *  onDelete      (topic) => void
 */
export default function TopicDetailsPanel({
    courseId,
    topic,
    topics = [],
    prerequisites = [],
    onEdit,
    onDelete,
}) {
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

    const handleToggleReviewed = () => {
        toggleReviewed.mutate({ id: topic.id, reviewed: !topic.reviewed });
    };

    return (
        <div className="card border-0 shadow-sm rounded-4 h-100 d-flex flex-column overflow-hidden">
            {/* Header */}
            <div className="p-3 border-bottom">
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

                <div className="d-flex align-items-start gap-2">
                    <h2 className="h6 fw-bold text-dark mb-0 flex-grow-1 me-1" style={{ lineHeight: 1.3 }}>
                        {topic.title}
                    </h2>
                    <div className="d-flex gap-1 flex-shrink-0">
                        {/* Reviewed toggle */}
                        <button
                            type="button"
                            className={`btn btn-sm px-2 py-1 ${topic.reviewed ? 'badge-soft-success border-0' : 'badge-soft-warning border-0'}`}
                            style={{ fontSize: '0.7rem', borderRadius: '0.375rem' }}
                            onClick={handleToggleReviewed}
                            disabled={toggleReviewed.isPending}
                            aria-label={topic.reviewed ? 'Mark as pending' : 'Mark as reviewed'}
                            title={topic.reviewed ? 'Mark as pending' : 'Mark as reviewed'}
                        >
                            {toggleReviewed.isPending ? (
                                <span
                                    className="spinner-border spinner-border-sm"
                                    style={{ width: 10, height: 10, borderWidth: 1.5 }}
                                    aria-hidden="true"
                                />
                            ) : (
                                <>
                                    <i
                                        className={`bi ${topic.reviewed ? 'bi-check-circle-fill' : 'bi-hourglass-split'} me-1`}
                                        aria-hidden="true"
                                    />
                                    {topic.reviewed ? 'Reviewed' : 'Pending'}
                                </>
                            )}
                        </button>

                        {/* Edit */}
                        <Button
                            variant="white"
                            size="sm"
                            className="px-2 py-1"
                            onClick={() => onEdit?.(topic)}
                            aria-label="Edit topic"
                            title="Edit topic"
                        >
                            <i className="bi bi-pencil" style={{ fontSize: '0.75rem' }} aria-hidden="true" />
                        </Button>

                        {/* Delete */}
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
            <div className="flex-grow-1 overflow-y-auto p-3" style={{ minHeight: 0 }}>
                {/* Description */}
                <section className="mb-4">
                    <div className="label-sm text-muted mb-1">Description</div>
                    {topic.description ? (
                        <p className="text-dark text-sm mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                            {topic.description}
                        </p>
                    ) : (
                        <p className="text-secondary text-sm mb-0 fst-italic">No description added yet.</p>
                    )}
                </section>

                {/* Metadata */}
                <section className="mb-4">
                    <div className="label-sm text-muted mb-2">Details</div>
                    <dl className="row row-cols-2 g-2 mb-0" style={{ fontSize: '0.8rem' }}>
                        <div className="col">
                            <dt className="fw-normal text-muted text-xs mb-0.5">Parent Topic</dt>
                            <dd className="mb-0 text-dark text-truncate">
                                {parentTopic ? parentTopic.title : '—'}
                            </dd>
                        </div>

                        <div className="col">
                            <dt className="fw-normal text-muted text-xs mb-0.5">Children</dt>
                            <dd className="mb-0 text-dark">{childCount}</dd>
                        </div>

                        <div className="col">
                            <dt className="fw-normal text-muted text-xs mb-0.5">Position</dt>
                            <dd className="mb-0 text-dark">{topic.position ?? 0}</dd>
                        </div>

                        <div className="col">
                            <dt className="fw-normal text-muted text-xs mb-0.5">Origin</dt>
                            <dd className="mb-0">
                                {isAiExtracted ? (
                                    <span className="cm-ai-chip">
                                        <i className="bi bi-stars me-1" aria-hidden="true" />
                                        AI Extracted
                                    </span>
                                ) : (
                                    <span className="text-dark">Manual</span>
                                )}
                            </dd>
                        </div>

                        {(topic.source_page_start != null || topic.source_page_end != null) && (
                            <div className="col">
                                <dt className="fw-normal text-muted text-xs mb-0.5">Source Pages</dt>
                                <dd className="mb-0 text-dark">
                                    {topic.source_page_start ?? '?'}
                                    {topic.source_page_end != null && topic.source_page_end !== topic.source_page_start
                                        ? `–${topic.source_page_end}`
                                        : ''}
                                </dd>
                            </div>
                        )}

                        {topic.created_at && (
                            <div className="col">
                                <dt className="fw-normal text-muted text-xs mb-0.5">Created</dt>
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
                        <span>Learning Paths & Subtree</span>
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
                    </div>
                </section>

                {/* Prerequisites */}
                <section>
                    <div className="label-sm text-muted mb-2">Prerequisites</div>
                    <TopicPrerequisites
                        courseId={courseId}
                        selectedTopic={topic}
                        topics={topics}
                        prerequisites={prerequisites}
                    />
                </section>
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
