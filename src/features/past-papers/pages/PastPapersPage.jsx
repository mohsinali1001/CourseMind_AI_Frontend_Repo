import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { useDebounce } from '@/hooks/useDebounce';
import { useReadyDocuments } from '@/features/documents/hooks/useReadyDocuments';
import { useTopics } from '@/features/syllabus/hooks/useTopics';
import { DEFAULT_PAGE_SIZE, REVIEW_STATUSES } from '../constants';
import { usePastPapers, usePastPaperStats } from '../hooks/usePastPapers';
import { useDeletePastPaper } from '../hooks/usePastPaperMutations';
import PastPaperHeader from '../components/PastPaperHeader';
import PastPaperStats from '../components/PastPaperStats';
import PastPaperFrequencyNote from '../components/PastPaperFrequencyNote';
import PastPaperFilters from '../components/PastPaperFilters';
import PastPaperTable from '../components/PastPaperTable';
import PastPaperFormModal from '../components/PastPaperFormModal';
import PastPaperDeleteDialog from '../components/PastPaperDeleteDialog';
import QuestionTopicModal from '../components/QuestionTopicModal';
import PastPaperDetailModal from '../components/PastPaperDetailModal';
import PastPaperSkeleton from '../components/PastPaperSkeleton';

/**
 * PastPapersPage - Main workspace tab for Past-Paper Questions & Topic Mapping with AI Review.
 */
export default function PastPapersPage() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    // ── Local Filter State ────────────────────────────────────────────────────
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [reviewStatus, setReviewStatus] = useState('');
    const [paperYear, setPaperYear] = useState('');
    const [documentId, setDocumentId] = useState('');

    const debouncedSearch = useDebounce(search.trim(), 300);

    // ── Modals State ──────────────────────────────────────────────────────────
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [deletingQuestion, setDeletingQuestion] = useState(null);
    const [topicModalQuestion, setTopicModalQuestion] = useState(null);
    const [detailQuestion, setDetailQuestion] = useState(null);

    // ── Data Dependencies (Stage 02 & Stage 03) ───────────────────────────────
    // Load past-paper documents of this course (ready or processing)
    const { documents: pastPaperDocs = [] } = useReadyDocuments(courseId, 'past_paper', { status: 'any' });

    // Load syllabus topics of this course
    const { topics: courseTopics = [] } = useTopics(courseId);

    // ── Query Filters Object ──────────────────────────────────────────────────
    const filters = useMemo(
        () => ({
            page,
            limit: DEFAULT_PAGE_SIZE,
            search: debouncedSearch || undefined,
            review_status: reviewStatus || undefined,
            paper_year: paperYear ? Number(paperYear) : undefined,
            document_id: documentId || undefined,
        }),
        [page, debouncedSearch, reviewStatus, paperYear, documentId]
    );

    // ── Server Queries ────────────────────────────────────────────────────────
    const {
        questions = [],
        meta = {},
        isLoading: questionsLoading,
        isFetching,
        isError: questionsError,
        refetch: refetchQuestions,
    } = usePastPapers(courseId, filters);

    const {
        stats = { total: 0, pending: 0, reviewed: 0, rejected: 0 },
    } = usePastPaperStats(courseId);

    // ── Delete Mutation ───────────────────────────────────────────────────────
    const deleteMutation = useDeletePastPaper(courseId);

    // ── Filter Handlers (Resets page to 1) ─────────────────────────────────────
    const handleSearchChange = (val) => {
        setSearch(val);
        setPage(1);
    };

    const handleReviewStatusChange = (val) => {
        setReviewStatus(val);
        setPage(1);
    };

    const handlePaperYearChange = (val) => {
        setPaperYear(val);
        setPage(1);
    };

    const handleDocumentIdChange = (val) => {
        setDocumentId(val);
        setPage(1);
    };

    const handleClearFilters = () => {
        setSearch('');
        setReviewStatus('');
        setPaperYear('');
        setDocumentId('');
        setPage(1);
    };

    const hasActiveFilters = Boolean(search || reviewStatus || paperYear || documentId);

    // Derive distinct paper years from past paper docs and questions
    const availableYears = useMemo(() => {
        const yearSet = new Set();
        pastPaperDocs.forEach((d) => d.academic_year && yearSet.add(d.academic_year));
        questions.forEach((q) => q.paper_year && yearSet.add(q.paper_year));
        return Array.from(yearSet).sort((a, b) => b - a);
    }, [pastPaperDocs, questions]);

    const handleDeleteConfirm = async () => {
        if (!deletingQuestion?.id) return;
        await deleteMutation.mutateAsync(deletingQuestion.id);
        setDeletingQuestion(null);
        // If this was the last item on page > 1, step back
        if (questions.length === 1 && page > 1) {
            setPage(page - 1);
        }
    };

    const courseDocumentsPath = coursePath(courseId, COURSE_TAB.DOCUMENTS);

    // Keep topicModalQuestion in sync with live cache if it was updated
    const liveTopicModalQuestion = useMemo(() => {
        if (!topicModalQuestion) return null;
        return questions.find((q) => q.id === topicModalQuestion.id) || topicModalQuestion;
    }, [topicModalQuestion, questions]);

    // Keep detailQuestion in sync with live cache if it was updated
    const liveDetailQuestion = useMemo(() => {
        if (!detailQuestion) return null;
        return questions.find((q) => q.id === detailQuestion.id) || detailQuestion;
    }, [detailQuestion, questions]);

    // ── Loading state ─────────────────────────────────────────────────────────
    const isInitialLoading = questionsLoading && !questions.length;
    if (isInitialLoading) {
        return <PastPaperSkeleton />;
    }

    // ── Error state ───────────────────────────────────────────────────────────
    if (questionsError) {
        return (
            <ErrorState
                title="Could not load past-paper questions"
                message="We encountered an error while fetching the question bank. Please try again."
                onRetry={refetchQuestions}
            />
        );
    }

    // ── Empty state (No questions created yet) ────────────────────────────────
    const totalQuestionsCourseWide = stats?.total ?? 0;
    if (totalQuestionsCourseWide === 0 && !hasActiveFilters && questions.length === 0) {
        return (
            <>
                <PastPaperHeader
                    onAddQuestion={() => setIsCreateOpen(true)}
                    onUploadPastPaper={() => navigate(courseDocumentsPath)}
                />

                <PastPaperFrequencyNote />

                {pastPaperDocs.length === 0 ? (
                    <EmptyState
                        icon="bi-journal-x"
                        iconVariant="warning"
                        title="Upload a Past Paper First"
                        description="Before creating questions, upload at least one past-paper PDF in your course documents. Questions are grounded in and linked to your actual examination papers."
                        actionLabel="Go to Documents"
                        actionIcon="bi-folder2-open"
                        onAction={() => navigate(courseDocumentsPath)}
                    />
                ) : (
                    <EmptyState
                        icon="bi-journal-text"
                        iconVariant="primary"
                        title="No past-paper questions yet"
                        description="Start building your question bank by recording questions from your previous examination papers, reviewing their difficulty, and connecting them to syllabus topics."
                        actionLabel="Add First Question"
                        actionIcon="bi-plus-lg"
                        onAction={() => setIsCreateOpen(true)}
                    />
                )}

                {/* Create modal */}
                <PastPaperFormModal
                    show={isCreateOpen}
                    onHide={() => setIsCreateOpen(false)}
                    courseId={courseId}
                    pastPaperDocuments={pastPaperDocs}
                    coursePathDocuments={courseDocumentsPath}
                    onSuccess={() => setPage(1)}
                />
            </>
        );
    }

    // ── Success state ─────────────────────────────────────────────────────────
    return (
        <div className="past-papers-workspace">
            {/* Header */}
            <PastPaperHeader
                onAddQuestion={() => setIsCreateOpen(true)}
                onUploadPastPaper={() => navigate(courseDocumentsPath)}
            />

            {/* AI Review Banner matching Stitch design */}
            <div className="card border-0 shadow-2xs rounded-4 p-3.5 bg-white mb-4">
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                    <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <h2 className="h6 fw-bold text-dark mb-0">Past-Paper Question Extraction Review</h2>
                            {stats.pending > 0 && (
                                <span className="badge badge-soft-warning border border-warning-subtle text-xs fw-bold px-2 py-0.5 rounded-pill">
                                    {stats.pending} to review
                                </span>
                            )}
                        </div>
                        <p className="text-secondary text-xs mb-0">
                            Only reviewed questions are used for practice drills &amp; insights.
                        </p>
                    </div>

                    {/* Quick review status filter tabs matching Stitch */}
                    <div className="d-flex align-items-center gap-1.5 p-1 bg-light border rounded-3 flex-wrap">
                        <button
                            type="button"
                            className={`btn btn-sm ${!reviewStatus ? 'btn-white shadow-2xs fw-bold text-primary' : 'btn-ghost text-secondary'} text-xs py-1 px-2.5 rounded-2`}
                            onClick={() => handleReviewStatusChange('')}
                        >
                            All ({stats.total})
                        </button>
                        <button
                            type="button"
                            className={`btn btn-sm ${reviewStatus === REVIEW_STATUSES.PENDING ? 'btn-white shadow-2xs fw-bold text-primary' : 'btn-ghost text-secondary'} text-xs py-1 px-2.5 rounded-2`}
                            onClick={() => handleReviewStatusChange(REVIEW_STATUSES.PENDING)}
                        >
                            Needs Review ({stats.pending})
                        </button>
                        <button
                            type="button"
                            className={`btn btn-sm ${reviewStatus === REVIEW_STATUSES.REVIEWED ? 'btn-white shadow-2xs fw-bold text-primary' : 'btn-ghost text-secondary'} text-xs py-1 px-2.5 rounded-2`}
                            onClick={() => handleReviewStatusChange(REVIEW_STATUSES.REVIEWED)}
                        >
                            Reviewed ({stats.reviewed})
                        </button>
                        <button
                            type="button"
                            className={`btn btn-sm ${reviewStatus === REVIEW_STATUSES.REJECTED ? 'btn-white shadow-2xs fw-bold text-primary' : 'btn-ghost text-secondary'} text-xs py-1 px-2.5 rounded-2`}
                            onClick={() => handleReviewStatusChange(REVIEW_STATUSES.REJECTED)}
                        >
                            Rejected ({stats.rejected})
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats row */}
            <PastPaperStats stats={stats} />

            {/* Pedagogical Grounding Note */}
            <PastPaperFrequencyNote />

            {/* Filter toolbar */}
            <PastPaperFilters
                search={search}
                onSearchChange={handleSearchChange}
                reviewStatus={reviewStatus}
                onReviewStatusChange={handleReviewStatusChange}
                paperYear={paperYear}
                onPaperYearChange={handlePaperYearChange}
                documentId={documentId}
                onDocumentIdChange={handleDocumentIdChange}
                onClearFilters={handleClearFilters}
                documents={pastPaperDocs}
                availableYears={availableYears}
                totalCount={meta.total ?? questions.length}
                page={page}
                pageSize={DEFAULT_PAGE_SIZE}
            />

            {/* Questions Table / Mobile Cards */}
            <PastPaperTable
                courseId={courseId}
                questions={questions}
                meta={meta}
                documents={pastPaperDocs}
                courseTopics={courseTopics}
                onPageChange={setPage}
                onViewDetail={setDetailQuestion}
                onEdit={setEditingQuestion}
                onDelete={setDeletingQuestion}
                onManageTopics={setTopicModalQuestion}
                onClearFilters={handleClearFilters}
                hasActiveFilters={hasActiveFilters}
                isFetching={isFetching}
            />

            {/* Create Question Modal */}
            <PastPaperFormModal
                show={isCreateOpen}
                onHide={() => setIsCreateOpen(false)}
                courseId={courseId}
                pastPaperDocuments={pastPaperDocs}
                coursePathDocuments={courseDocumentsPath}
                onSuccess={() => setPage(1)}
            />

            {/* Edit Question Modal */}
            <PastPaperFormModal
                show={Boolean(editingQuestion)}
                onHide={() => setEditingQuestion(null)}
                courseId={courseId}
                question={editingQuestion}
                pastPaperDocuments={pastPaperDocs}
                coursePathDocuments={courseDocumentsPath}
            />

            {/* Topic Mapping Modal */}
            <QuestionTopicModal
                show={Boolean(topicModalQuestion)}
                onHide={() => setTopicModalQuestion(null)}
                courseId={courseId}
                question={liveTopicModalQuestion}
                courseTopics={courseTopics}
            />

            {/* Delete Confirmation Dialog */}
            <PastPaperDeleteDialog
                show={Boolean(deletingQuestion)}
                onHide={() => setDeletingQuestion(null)}
                question={deletingQuestion}
                onConfirm={handleDeleteConfirm}
                isLoading={deleteMutation.isPending}
            />

            {/* Full Question Details Modal */}
            <PastPaperDetailModal
                show={Boolean(detailQuestion)}
                onHide={() => setDetailQuestion(null)}
                courseId={courseId}
                question={liveDetailQuestion}
                documents={pastPaperDocs}
                courseTopics={courseTopics}
                onEdit={setEditingQuestion}
                onDelete={setDeletingQuestion}
                onManageTopics={setTopicModalQuestion}
            />
        </div>
    );
}
