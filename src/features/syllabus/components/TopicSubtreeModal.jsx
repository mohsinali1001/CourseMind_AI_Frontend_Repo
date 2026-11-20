import { Link } from 'react-router-dom';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Loader from '@/components/ui/Loader';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { useSyllabusSubtree } from '../hooks/useLearningPath';

/**
 * TopicSubtreeModal (Stage 8C)
 * Displays the Depth-First Search (DFS) descendant tree of a topic and its sub-topics.
 *
 * Props:
 *  show      boolean
 *  onHide    () => void
 *  courseId  string
 *  topic     flat topic object
 */
export default function TopicSubtreeModal({
    show,
    onHide,
    courseId,
    topic,
}) {
    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
    } = useSyllabusSubtree(courseId, topic?.id, { enabled: Boolean(show && topic?.id) });

    const topics = data?.topics ?? [];
    const algorithm = data?.algorithm || 'Depth-First Search (DFS)';
    const totalCount = topics.length;

    return (
        <Modal
            show={show}
            onHide={onHide}
            size="lg"
            title="Topic Hierarchy & Subtree"
            subtitle={topic ? `All descendant topics and sub-units under "${topic.title}"` : 'Topic Subtree'}
            footer={
                <div className="d-flex align-items-center justify-content-between w-100">
                    <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1">
                        <i className="bi bi-diagram-3 text-info me-1" aria-hidden="true" />
                        {algorithm}
                    </span>
                    <div className="d-flex align-items-center gap-2">
                        {topic && (
                            <Link
                                to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${topic.id}`}
                                className="btn btn-sm btn-gradient text-xs px-3 py-1.5 shadow-sm d-inline-flex align-items-center gap-1.5"
                                onClick={onHide}
                            >
                                <i className="bi bi-play-circle-fill" aria-hidden="true" />
                                <span>Practise This Unit</span>
                            </Link>
                        )}
                        <Button variant="white" size="sm" onClick={onHide}>
                            Close
                        </Button>
                    </div>
                </div>
            }
        >
            {isLoading ? (
                <div className="py-5 text-center">
                    <Loader size="md" variant="primary" className="mb-3" />
                    <p className="text-secondary text-xs mb-0">
                        Traversing topic subtree hierarchy...
                    </p>
                </div>
            ) : isError ? (
                <div className="py-4 text-center">
                    <div
                        className="badge-soft-danger rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                        style={{ width: 48, height: 48 }}
                    >
                        <i className="bi bi-exclamation-triangle-fill text-danger fs-5" aria-hidden="true" />
                    </div>
                    <h3 className="h6 fw-bold text-dark mb-1">Could Not Retrieve Subtree</h3>
                    <p className="text-secondary text-xs mb-3 mx-auto" style={{ maxWidth: 380 }}>
                        {error?.response?.status === 503
                            ? 'Topic subtree service is temporarily unavailable. Please verify topic structure.'
                            : error?.message || 'Failed to traverse topic subtree.'}
                    </p>
                    <Button variant="white" size="sm" onClick={() => refetch()}>
                        <i className="bi bi-arrow-repeat me-1.5" aria-hidden="true" />
                        Retry
                    </Button>
                </div>
            ) : totalCount === 0 ? (
                <div className="py-4 text-center text-secondary">
                    <i className="bi bi-diagram-2 fs-3 text-secondary mb-2 d-block" aria-hidden="true" />
                    <p className="text-xs mb-0">No sub-topics found under this topic.</p>
                </div>
            ) : (
                <div className="py-2">
                    <div className="d-flex align-items-center justify-content-between mb-3 px-1">
                        <span className="text-secondary text-xs">
                            Depth-first hierarchy of {totalCount} {totalCount === 1 ? 'topic' : 'topics'} in this subtree:
                        </span>
                        <span className="badge badge-soft-info rounded-pill text-2xs fw-bold px-2.5 py-1">
                            {totalCount} Nodes
                        </span>
                    </div>

                    <div className="topic-subtree-list d-flex flex-column gap-2">
                        {topics.map((node, idx) => {
                            const isRoot = node.topic_id === topic?.id;
                            const depth = Number(node.depth) || 0;
                            const indentPx = Math.min(depth * 24, 96);

                            return (
                                <div
                                    key={node.topic_id || idx}
                                    className={`p-2.5 px-3 rounded-3 border transition-all d-flex align-items-center justify-content-between gap-2.5 ${
                                        isRoot
                                            ? 'bg-light border-primary border-opacity-50'
                                            : 'bg-white border-light-subtle shadow-2xs hover-shadow-xs'
                                    }`}
                                    style={{ marginLeft: `${indentPx}px` }}
                                >
                                    <div className="d-flex align-items-center gap-2 min-w-0">
                                        <i
                                            className={`bi ${
                                                isRoot
                                                    ? 'bi-folder2-open text-primary fs-5'
                                                    : depth > 1
                                                    ? 'bi-arrow-return-right text-muted'
                                                    : 'bi-file-earmark-text text-secondary'
                                            }`}
                                            aria-hidden="true"
                                        />
                                        <div className="min-w-0">
                                            <div className="d-flex align-items-center gap-2 flex-wrap">
                                                <span className={`fw-semibold text-xs ${isRoot ? 'text-primary fw-bold' : 'text-dark'}`}>
                                                    {node.topic_title || 'Topic'}
                                                </span>
                                                {isRoot ? (
                                                    <span className="badge badge-soft-primary rounded-pill text-2xs px-2 py-0.5">
                                                        Root Unit
                                                    </span>
                                                ) : (
                                                    <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5">
                                                        Depth {depth}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <Link
                                        to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${node.topic_id}`}
                                        className="btn btn-sm btn-white border border-light-subtle text-primary text-2xs px-2 py-1 shadow-2xs d-inline-flex align-items-center gap-1 flex-shrink-0"
                                        onClick={onHide}
                                    >
                                        <i className="bi bi-lightning-charge" aria-hidden="true" />
                                        <span>Practise</span>
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </Modal>
    );
}
