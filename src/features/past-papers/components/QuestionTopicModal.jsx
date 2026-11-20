import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import TopicSelect from '@/components/shared/TopicSelect';
import { useMapQuestionTopic, useUnmapQuestionTopic } from '../hooks/usePastPaperMutations';

/**
 * Topic mapping modal for a past-paper question.
 * Allows adding topics (via TopicSelect) and removing existing mapped topics.
 */
export default function QuestionTopicModal({
    show,
    onHide,
    courseId,
    question,
    courseTopics = [],
}) {
    const [chosenTopicId, setChosenTopicId] = useState('');

    const mapMutation = useMapQuestionTopic(courseId, {
        onSuccess: () => setChosenTopicId(''),
    });
    const unmapMutation = useUnmapQuestionTopic(courseId);

    if (!question) return null;

    const mappedEdges = question.topics || [];
    const mappedTopicIds = mappedEdges.map((m) => m.topic_id);

    // Filter course topics to build mapped list
    const mappedTopicsWithDetails = mappedEdges.map((edge) => {
        const topic = courseTopics.find((t) => t.id === edge.topic_id);
        return {
            topic_id: edge.topic_id,
            title: topic?.title || 'Unknown Topic',
            mapping_method: edge.mapping_method,
        };
    });

    const handleAddMapping = () => {
        if (!chosenTopicId) return;
        mapMutation.mutate({ questionId: question.id, topicId: chosenTopicId });
    };

    const handleRemoveMapping = (topicId) => {
        unmapMutation.mutate({ questionId: question.id, topicId });
    };

    const isPending = mapMutation.isPending || unmapMutation.isPending;

    return (
        <Modal
            show={show}
            onHide={isPending ? undefined : onHide}
            centered
            backdrop={isPending ? 'static' : true}
            keyboard={!isPending}
            closeButton={!isPending}
            title={`Topic Mapping • ${question.question_number || 'Question'}`}
        >
            <div className="mb-3">
                <div className="label-sm text-muted mb-1">Question Prompt</div>
                <div
                    className="p-2.5 rounded-3 bg-light text-dark text-sm border text-truncate"
                    title={question.question_text}
                >
                    {question.question_text}
                </div>
            </div>

            {/* Currently Mapped Topics */}
            <div className="mb-4">
                <div className="label-sm text-muted mb-2">
                    Mapped Topics ({mappedTopicsWithDetails.length})
                </div>

                {mappedTopicsWithDetails.length === 0 ? (
                    <p className="text-secondary text-sm fst-italic mb-0">
                        No topics mapped to this question yet. Use the selector below to connect it to syllabus topics.
                    </p>
                ) : (
                    <div className="d-flex flex-wrap gap-2">
                        {mappedTopicsWithDetails.map((t) => (
                            <div
                                key={t.topic_id}
                                className="d-flex align-items-center gap-1.5 px-2.5 py-1 rounded-3 border bg-white shadow-2xs text-sm"
                            >
                                <span className="fw-medium text-dark">{t.title}</span>
                                <button
                                    type="button"
                                    className="btn p-0 border-0 bg-transparent text-danger d-flex align-items-center"
                                    onClick={() => handleRemoveMapping(t.topic_id)}
                                    disabled={unmapMutation.isPending && unmapMutation.variables?.topicId === t.topic_id}
                                    title="Remove mapping"
                                    aria-label={`Remove topic mapping: ${t.title}`}
                                >
                                    {unmapMutation.isPending && unmapMutation.variables?.topicId === t.topic_id ? (
                                        <span className="spinner-border spinner-border-sm" style={{ width: 10, height: 10 }} />
                                    ) : (
                                        <i className="bi bi-x text-danger fs-6" />
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add Mapping Form */}
            <div className="p-3 rounded-4 bg-light border">
                <div className="label-sm text-muted mb-2">Add Topic Mapping</div>
                <div className="d-flex gap-2 align-items-end">
                    <div className="flex-grow-1">
                        <TopicSelect
                            topics={courseTopics}
                            value={chosenTopicId}
                            onChange={setChosenTopicId}
                            placeholder="Select a syllabus topic…"
                            excludeIds={mappedTopicIds}
                            allowEmpty
                            size="sm"
                        />
                    </div>
                    <Button
                        variant="gradient"
                        size="sm"
                        className="px-3 py-1.5 flex-shrink-0"
                        onClick={handleAddMapping}
                        disabled={!chosenTopicId || mapMutation.isPending}
                        isLoading={mapMutation.isPending}
                        loadingText="Adding…"
                    >
                        Map Topic
                    </Button>
                </div>
            </div>

            <div className="d-flex justify-content-end mt-4">
                <Button variant="white" size="sm" onClick={onHide} disabled={isPending} className="px-3 py-1.5">
                    Close
                </Button>
            </div>
        </Modal>
    );
}
