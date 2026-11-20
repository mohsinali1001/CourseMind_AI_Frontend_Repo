import { Link } from 'react-router-dom';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Loader from '@/components/ui/Loader';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { usePrerequisitePath } from '../hooks/useLearningPath';

/**
 * TopicLearningPathModal (Stage 8C)
 * Displays the Breadth-First Search (BFS) prerequisite learning path from foundation to target topic.
 *
 * Props:
 *  show      boolean
 *  onHide    () => void
 *  courseId  string
 *  topic     flat topic object
 */
export default function TopicLearningPathModal({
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
    } = usePrerequisitePath(courseId, topic?.id, { enabled: Boolean(show && topic?.id) });

    const path = data?.path ?? [];
    const algorithm = data?.algorithm || 'Breadth-First Search (BFS)';
    const isSingleTopic = path.length === 1 && path[0]?.topic_id === topic?.id;

    return (
        <Modal
            show={show}
            onHide={onHide}
            size="lg"
            title="Prerequisite Learning Path"
            subtitle={topic ? `Optimal study sequence to master "${topic.title}"` : 'Prerequisite Path'}
            footer={
                <div className="d-flex align-items-center justify-content-between w-100">
                    <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1">
                        <i className="bi bi-cpu text-primary me-1" aria-hidden="true" />
                        {algorithm}
                    </span>
                    <Button variant="white" size="sm" onClick={onHide}>
                        Close
                    </Button>
                </div>
            }
        >
            {isLoading ? (
                <div className="py-5 text-center">
                    <Loader size="md" variant="primary" className="mb-3" />
                    <p className="text-secondary text-xs mb-0">
                        Computing prerequisite dependency path...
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
                    <h3 className="h6 fw-bold text-dark mb-1">Could Not Compute Path</h3>
                    <p className="text-secondary text-xs mb-3 mx-auto" style={{ maxWidth: 380 }}>
                        {error?.response?.status === 503
                            ? 'Prerequisite path service is temporarily unavailable. Please verify topic prerequisites in the curriculum.'
                            : error?.message || 'Failed to calculate prerequisite learning path.'}
                    </p>
                    <Button variant="white" size="sm" onClick={() => refetch()}>
                        <i className="bi bi-arrow-repeat me-1.5" aria-hidden="true" />
                        Retry
                    </Button>
                </div>
            ) : path.length === 0 ? (
                <div className="py-4 text-center text-secondary">
                    <i className="bi bi-info-circle fs-3 text-secondary mb-2 d-block" aria-hidden="true" />
                    <p className="text-xs mb-0">No prerequisite information available for this topic.</p>
                </div>
            ) : isSingleTopic ? (
                <div className="py-3">
                    <div className="p-3.5 rounded-3 bg-light border border-light-subtle text-center mb-3">
                        <span className="badge badge-soft-success rounded-pill text-xs fw-semibold px-2.5 py-1 mb-2 d-inline-flex align-items-center gap-1">
                            <i className="bi bi-check-circle-fill" aria-hidden="true" />
                            Direct Foundation Topic
                        </span>
                        <h4 className="fs-6 fw-bold text-dark mb-1">{topic?.title}</h4>
                        <p className="text-secondary text-xs mb-3 mx-auto" style={{ maxWidth: 440 }}>
                            This topic has no prerequisite dependencies. You can start practising and studying it immediately.
                        </p>
                        <Link
                            to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${topic.id}`}
                            className="btn btn-sm btn-gradient text-xs px-3.5 py-1.5 shadow-sm d-inline-flex align-items-center gap-1.5"
                            onClick={onHide}
                        >
                            <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                            <span>Practise This Topic</span>
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="py-2">
                    <div className="d-flex align-items-center justify-content-between mb-3 px-1">
                        <span className="text-secondary text-xs">
                            Study these {path.length} topics in sequence from foundation to target:
                        </span>
                        <span className="badge badge-soft-primary rounded-pill text-2xs fw-bold px-2.5 py-1">
                            {path.length} Steps
                        </span>
                    </div>

                    <div className="learning-path-stepper position-relative ps-4 pe-2">
                        {path.map((step, idx) => {
                            const isTarget = step.topic_id === topic?.id;
                            const isLast = idx === path.length - 1;

                            return (
                                <div
                                    key={step.topic_id || idx}
                                    className={`learning-path-step position-relative pb-3 ${
                                        !isLast ? 'border-start-dashed' : ''
                                    }`}
                                >
                                    {/* Step marker */}
                                    <div
                                        className={`learning-path-marker position-absolute rounded-circle d-flex align-items-center justify-content-center fw-bold text-xs ${
                                            isTarget
                                                ? 'bg-primary text-white shadow-sm ring-2'
                                                : 'bg-white border border-primary text-primary'
                                        }`}
                                        style={{
                                            left: -28,
                                            top: 0,
                                            width: 24,
                                            height: 24,
                                        }}
                                    >
                                        {idx + 1}
                                    </div>

                                    {/* Step content card */}
                                    <div
                                        className={`p-3 rounded-3 border transition-all ${
                                            isTarget
                                                ? 'bg-primary-subtle border-primary-subtle'
                                                : 'bg-white border-light-subtle shadow-2xs hover-shadow-xs'
                                        }`}
                                    >
                                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                                            <div className="min-w-0">
                                                <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                                                    <span className={`fw-bold text-xs ${isTarget ? 'text-primary' : 'text-dark'}`}>
                                                        {step.topic_title || 'Topic'}
                                                    </span>
                                                    {isTarget ? (
                                                        <span className="badge bg-primary text-white rounded-pill text-2xs px-2 py-0.5">
                                                            Target Topic
                                                        </span>
                                                    ) : (
                                                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5">
                                                            Step {idx + 1} Prerequisite
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <Link
                                                to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${step.topic_id}`}
                                                className={`btn btn-sm text-2xs px-2.5 py-1 d-inline-flex align-items-center gap-1 ${
                                                    isTarget
                                                        ? 'btn-gradient shadow-sm'
                                                        : 'btn-white border border-light-subtle text-primary shadow-2xs'
                                                }`}
                                                onClick={onHide}
                                            >
                                                <i className="bi bi-lightning-charge" aria-hidden="true" />
                                                <span>Practise</span>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </Modal>
    );
}
