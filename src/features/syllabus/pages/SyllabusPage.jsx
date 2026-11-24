import { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import Button from '@/components/ui/Button';
import SyllabusStats from '../components/SyllabusStats';
import SyllabusSkeleton from '../components/SyllabusSkeleton';
import TopicTree from '../components/TopicTree';
import TopicDetailsPanel from '../components/TopicDetailsPanel';
import TopicFormModal from '../components/TopicFormModal';
import TopicDeleteDialog from '../components/TopicDeleteDialog';
import { useTopics } from '../hooks/useTopics';
import { usePrerequisites } from '../hooks/usePrerequisites';
import { useDocuments } from '@/features/documents/hooks/useDocuments';
import { usePastPaperStats } from '@/features/past-papers/hooks/usePastPapers';
import { useDeleteTopic, useReorderTopic } from '../hooks/useTopicMutations';
import { buildTopicTree, getSiblings } from '../utils/buildTopicTree';

/**
 * SyllabusPage — main syllabus feature page with AI review workflows.
 * Composed inside CourseWorkspaceLayout (nested route).
 */
export default function SyllabusPage() {
    const { courseId } = useParams();

    // ── Server state ──────────────────────────────────────────────────────────
    const {
        topics = [],
        isLoading: topicsLoading,
        isError: topicsError,
        refetch: refetchTopics,
    } = useTopics(courseId);

    const {
        prerequisites = [],
        isLoading: prereqLoading,
    } = usePrerequisites(courseId);

    const { documents = [] } = useDocuments(courseId);
    const { stats: pastPaperStats } = usePastPaperStats(courseId);

    // ── Mutations ─────────────────────────────────────────────────────────────
    const deleteTopic = useDeleteTopic(courseId);
    const reorderTopic = useReorderTopic(courseId);

    // ── Local state ───────────────────────────────────────────────────────────
    const [selectedTopicId, setSelectedTopicId] = useState(null);
    const [filterNeedsReview, setFilterNeedsReview] = useState(false);

    // Modal: create / edit
    const [modal, setModal] = useState({ show: false, editingTopic: null, initialParentId: null });

    // Delete dialog
    const [deleteDialog, setDeleteDialog] = useState({ show: false, topic: null });

    // ── Derived data ──────────────────────────────────────────────────────────
    const treeNodes = useMemo(() => buildTopicTree(topics), [topics]);

    const reviewedTopicsCount = useMemo(() => topics.filter((t) => t.reviewed).length, [topics]);
    const unreviewedAiTopics = useMemo(
        () => topics.filter((t) => (t.origin === 'ai' || t.origin === 'ai_extracted') && !t.reviewed),
        [topics]
    );
    const unreviewedAiCount = unreviewedAiTopics.length;

    // Active selection: user choice if valid, otherwise first available topic
    const effectiveSelectedId = useMemo(() => {
        if (!topics.length) return null;
        if (selectedTopicId && topics.some((t) => t.id === selectedTopicId)) {
            return selectedTopicId;
        }
        // If filterNeedsReview is active, prefer selecting first unreviewed topic
        if (filterNeedsReview && unreviewedAiTopics.length > 0) {
            return unreviewedAiTopics[0].id;
        }
        return topics[0].id;
    }, [topics, selectedTopicId, filterNeedsReview, unreviewedAiTopics]);

    const selectedTopic = useMemo(
        () => (effectiveSelectedId ? topics.find((t) => t.id === effectiveSelectedId) ?? null : null),
        [effectiveSelectedId, topics]
    );

    // ── Loading / error ───────────────────────────────────────────────────────
    const isLoading = topicsLoading || prereqLoading;

    if (isLoading) return <SyllabusSkeleton />;

    if (topicsError) {
        return (
            <ErrorState
                title="Could not load syllabus"
                message="We couldn't fetch the topic list. Please try again."
                onRetry={refetchTopics}
            />
        );
    }

    // ── Handlers ──────────────────────────────────────────────────────────────

    const openCreateModal = (initialParentId = null) => {
        setModal({ show: true, editingTopic: null, initialParentId });
    };

    const openEditModal = (topic) => {
        setModal({ show: true, editingTopic: topic, initialParentId: null });
    };

    const closeModal = () => {
        setModal((prev) => ({ ...prev, show: false }));
    };

    const openDeleteDialog = (topic) => {
        setDeleteDialog({ show: true, topic });
    };

    const closeDeleteDialog = () => {
        setDeleteDialog((prev) => ({ ...prev, show: false }));
    };

    const handleConfirmDelete = () => {
        const topicToDelete = deleteDialog.topic;
        if (!topicToDelete) return;
        deleteTopic.mutate(topicToDelete.id, {
            onSuccess: () => {
                // If deleted topic was selected, clear selection
                if (selectedTopicId === topicToDelete.id) {
                    setSelectedTopicId(null);
                }
                closeDeleteDialog();
            },
        });
    };

    const handleMoveUp = (topic) => {
        const siblings = getSiblings(topic.parent_topic_id ?? null, topics);
        const idx = siblings.findIndex((s) => s.id === topic.id);
        if (idx <= 0) return;
        const prevSibling = siblings[idx - 1];
        reorderTopic.mutate({
            topicId: topic.id,
            newPosition: prevSibling.position ?? idx - 1,
            siblingId: prevSibling.id,
            siblingPosition: topic.position ?? idx,
        });
    };

    const handleMoveDown = (topic) => {
        const siblings = getSiblings(topic.parent_topic_id ?? null, topics);
        const idx = siblings.findIndex((s) => s.id === topic.id);
        if (idx < 0 || idx >= siblings.length - 1) return;
        const nextSibling = siblings[idx + 1];
        reorderTopic.mutate({
            topicId: topic.id,
            newPosition: nextSibling.position ?? idx + 1,
            siblingId: nextSibling.id,
            siblingPosition: topic.position ?? idx,
        });
    };

    // ── Empty state ───────────────────────────────────────────────────────────
    if (topics.length === 0) {
        return (
            <>
                <EmptyState
                    icon="bi-diagram-3"
                    iconVariant="primary"
                    title="No syllabus topics yet"
                    description="Start building your course curriculum by adding top-level topics. You can nest subtopics, add descriptions, track review status, and define prerequisite relationships."
                    actionLabel="Add First Topic"
                    actionIcon="bi-plus-lg"
                    onAction={() => openCreateModal(null)}
                />

                <TopicFormModal
                    show={modal.show}
                    onHide={closeModal}
                    courseId={courseId}
                    topics={topics}
                    topic={modal.editingTopic}
                    initialParentId={modal.initialParentId}
                    onSuccess={(created) => {
                        if (created?.id) {
                            setSelectedTopicId(created.id);
                        }
                    }}
                />
            </>
        );
    }

    // ── Success state ─────────────────────────────────────────────────────────
    return (
        <>
            {/* Page header */}
            <div className="d-flex align-items-center justify-content-between gap-3 mb-4 flex-wrap">
                <div>
                    <h1 className="h4 fw-bold text-dark mb-1">Curriculum Knowledge &amp; Extraction Review</h1>
                    <p className="text-secondary text-sm mb-0">
                        Manage course topics, review AI-extracted curriculum nodes, and configure prerequisites.
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2.5 flex-wrap">
                    {/* Top status pills matching Stitch design */}
                    <div className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill bg-light border text-xs font-medium text-secondary">
                        <span className="rounded-circle d-inline-block bg-success" style={{ width: 8, height: 8 }} />
                        <span>{reviewedTopicsCount}/{topics.length} Topics Verified</span>
                    </div>

                    {pastPaperStats && pastPaperStats.total > 0 && (
                        <div className="d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-pill bg-light border text-xs font-medium text-secondary">
                            <span className="rounded-circle d-inline-block" style={{ width: 8, height: 8, backgroundColor: '#7c3aed' }} />
                            <span>{pastPaperStats.reviewed}/{pastPaperStats.total} Questions Verified</span>
                        </div>
                    )}

                    <div className="d-flex gap-2 ms-sm-2">
                        <Button
                            variant="white"
                            size="sm"
                            className="px-3 py-2"
                            onClick={() => openCreateModal(effectiveSelectedId)}
                            title={effectiveSelectedId ? 'Add a child topic under the selected topic' : 'Add a top-level topic'}
                        >
                            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                            {effectiveSelectedId ? 'Add Child' : 'Add Topic'}
                        </Button>
                        <Button
                            variant="gradient"
                            size="sm"
                            className="px-3 py-2"
                            onClick={() => openCreateModal(null)}
                        >
                            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                            Add Top-Level Topic
                        </Button>
                    </div>
                </div>
            </div>

            {/* AI Review Banner */}
            {unreviewedAiCount > 0 && (
                <div className="card border-0 shadow-2xs rounded-4 p-3 bg-white mb-4">
                    <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                        <div className="d-flex align-items-center gap-3">
                            <div
                                className="rounded-3 bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                                style={{ width: 42, height: 42 }}
                            >
                                <i className="bi bi-stars fs-5" aria-hidden="true" />
                            </div>
                            <div>
                                <h6 className="fw-bold text-dark mb-0.5">
                                    {unreviewedAiCount} AI-extracted topic{unreviewedAiCount === 1 ? '' : 's'} need review
                                </h6>
                                <p className="text-secondary text-xs mb-0">
                                    Verify extracted syllabus units to activate exam readiness tracking and practice generation.
                                </p>
                            </div>
                        </div>

                        <div className="d-flex align-items-center gap-2 flex-shrink-0">
                            <button
                                type="button"
                                className={`btn btn-sm ${filterNeedsReview ? 'btn-primary' : 'btn-outline-secondary'} text-xs fw-semibold px-3 py-1.5 rounded-3`}
                                onClick={() => setFilterNeedsReview(true)}
                            >
                                Needs Review ({unreviewedAiCount})
                            </button>
                            <button
                                type="button"
                                className={`btn btn-sm ${!filterNeedsReview ? 'btn-primary' : 'btn-outline-secondary'} text-xs fw-semibold px-3 py-1.5 rounded-3`}
                                onClick={() => setFilterNeedsReview(false)}
                            >
                                All Topics ({topics.length})
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Stats summary cards */}
            <SyllabusStats topics={topics} />

            {/* Two-panel layout */}
            <div className="syllabus-layout">
                {/* Left: tree */}
                <div className="syllabus-panel">
                    <TopicTree
                        treeNodes={treeNodes}
                        selectedId={effectiveSelectedId}
                        onSelect={setSelectedTopicId}
                        flatTopics={topics}
                        onMoveUp={handleMoveUp}
                        onMoveDown={handleMoveDown}
                        isReorderPending={reorderTopic.isPending}
                        filterNeedsReview={filterNeedsReview}
                    />
                </div>

                {/* Right: details */}
                <div className="syllabus-panel">
                    <TopicDetailsPanel
                        courseId={courseId}
                        topic={selectedTopic}
                        topics={topics}
                        prerequisites={prerequisites}
                        documents={documents}
                        onEdit={openEditModal}
                        onDelete={openDeleteDialog}
                    />
                </div>
            </div>

            {/* Create / Edit modal */}
            <TopicFormModal
                show={modal.show}
                onHide={closeModal}
                courseId={courseId}
                topics={topics}
                topic={modal.editingTopic}
                initialParentId={modal.initialParentId}
                onSuccess={(created) => {
                    if (created?.id) {
                        setSelectedTopicId(created.id);
                    }
                }}
            />

            {/* Delete dialog */}
            <TopicDeleteDialog
                show={deleteDialog.show}
                onHide={closeDeleteDialog}
                topic={deleteDialog.topic}
                onConfirm={handleConfirmDelete}
                isLoading={deleteTopic.isPending}
            />
        </>
    );
}
