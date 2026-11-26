import { useState } from 'react';
import TopicSelect from '@/components/shared/TopicSelect';
import Button from '@/components/ui/Button';
import PrerequisiteCard from './PrerequisiteCard';
import { useAddPrerequisite, useRemovePrerequisite } from '../hooks/usePrerequisiteMutations';

/**
 * TopicPrerequisites — "Requires" and "Required By" sections for a selected topic.
 *
 * Props:
 *  courseId       string
 *  selectedTopic  flat topic object (the topic whose prerequisites we're viewing)
 *  topics         flat topic array
 *  prerequisites  flat edge array from API
 */
export default function TopicPrerequisites({
    courseId,
    selectedTopic,
    topics = [],
    prerequisites = [],
}) {
    const [addingPrereq, setAddingPrereq] = useState(false);
    const [chosenId, setChosenId] = useState('');

    const addPrerequisite = useAddPrerequisite(courseId, {
        onSuccess: () => {
            setAddingPrereq(false);
            setChosenId('');
        },
    });
    const removePrerequisite = useRemovePrerequisite(courseId);

    if (!selectedTopic) return null;

    const topicId = selectedTopic.id;

    // Edges where this topic requires another topic
    const requiresEdges = prerequisites.filter((e) => e.topic_id === topicId);
    // Edges where this topic is required by another topic
    const requiredByEdges = prerequisites.filter((e) => e.prerequisite_topic_id === topicId);

    // IDs already required (to exclude from add-selector)
    const alreadyRequiredIds = new Set([
        topicId,
        ...requiresEdges.map((e) => e.prerequisite_topic_id),
    ]);
    const addableTopics = topics.filter((t) => !alreadyRequiredIds.has(t.id));

    const handleAdd = () => {
        if (!chosenId) return;
        addPrerequisite.mutate({
            topic_id: topicId,
            prerequisite_topic_id: chosenId,
        });
    };

    const handleRemove = (edgeId) => {
        removePrerequisite.mutate(edgeId);
    };

    return (
        <div>
            {/* ── Requires section ─────────────────────────────────────── */}
            <div className="mb-4">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                    <span className="label-sm text-muted">
                        <i className="bi bi-arrow-left-circle me-1" aria-hidden="true" />
                        Requires (Must Study First)
                    </span>
                    {!addingPrereq && (
                        <button
                            type="button"
                            className="btn btn-ghost btn-sm py-0.5 px-2 text-xs"
                            onClick={() => { setAddingPrereq(true); setChosenId(''); }}
                            disabled={addableTopics.length === 0}
                            title={addableTopics.length === 0 ? 'No other topics to add' : 'Add prerequisite'}
                        >
                            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                            Add
                        </button>
                    )}
                </div>

                {/* Add prerequisite inline */}
                {addingPrereq && (
                    <div className="d-flex flex-wrap gap-2 align-items-end mb-2 p-2.5 rounded-3 border bg-light">
                        <div className="flex-grow-1 min-w-0" style={{ minWidth: 180 }}>
                            <TopicSelect
                                topics={addableTopics}
                                value={chosenId}
                                onChange={setChosenId}
                                placeholder="Select a prerequisite topic…"
                                allowEmpty
                                size="sm"
                            />
                        </div>
                        <div className="d-flex gap-2 flex-shrink-0">
                            <Button
                                variant="gradient"
                                size="sm"
                                className="px-2 py-1"
                                onClick={handleAdd}
                                disabled={!chosenId || addPrerequisite.isPending}
                                isLoading={addPrerequisite.isPending}
                                loadingText="Adding…"
                            >
                                Add
                            </Button>
                            <Button
                                variant="white"
                                size="sm"
                                className="px-2 py-1"
                                onClick={() => { setAddingPrereq(false); setChosenId(''); }}
                                disabled={addPrerequisite.isPending}
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                )}

                {requiresEdges.length === 0 ? (
                    <p className="text-secondary text-sm mb-0">
                        No prerequisites — this topic can be studied at any time.
                    </p>
                ) : (
                    requiresEdges.map((edge) => {
                        const prereqTopic = topics.find((t) => t.id === edge.prerequisite_topic_id);
                        return (
                            <PrerequisiteCard
                                key={edge.id}
                                topic={prereqTopic}
                                edgeId={edge.id}
                                onRemove={handleRemove}
                                isRemoving={
                                    removePrerequisite.isPending &&
                                    removePrerequisite.variables === edge.id
                                }
                                allTopics={topics}
                            />
                        );
                    })
                )}
            </div>

            {/* ── Required By section ───────────────────────────────────── */}
            <div>
                <div className="mb-2">
                    <span className="label-sm text-muted">
                        <i className="bi bi-arrow-right-circle me-1" aria-hidden="true" />
                        Required By (Dependent Topics)
                    </span>
                </div>

                {requiredByEdges.length === 0 ? (
                    <p className="text-secondary text-sm mb-0">
                        No topics depend on this one yet.
                    </p>
                ) : (
                    requiredByEdges.map((edge) => {
                        const dependentTopic = topics.find((t) => t.id === edge.topic_id);
                        return (
                            <PrerequisiteCard
                                key={edge.id}
                                topic={dependentTopic}
                                edgeId={edge.id}
                                readOnly
                                allTopics={topics}
                            />
                        );
                    })
                )}
            </div>
        </div>
    );
}
