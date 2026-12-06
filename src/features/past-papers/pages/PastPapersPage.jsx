import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { useDebounce } from '@/hooks/useDebounce';
import { useReadyDocuments } from '@/features/documents/hooks/useReadyDocuments';
import { useTopics } from '@/features/syllabus/hooks/useTopics';
import {
    DEFAULT_PAGE_SIZE,
    PREDICTED_DIFFICULTIES,
    REVIEW_STATUSES,
} from '../constants';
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
import SuggestTopicsDrawer from '@/features/ml/components/SuggestTopicsDrawer';
import PredictDifficultyDialog from '@/features/ml/components/PredictDifficultyDialog';

/**
 * PastPapersPage - Main workspace tab for Past-Paper Questions & Topic Mapping with AI Review.
 */
export default function PastPapersPage() {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // ── Local Filter State ────────────────────────────────────────────────────
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [reviewStatus, setReviewStatus] = useState('');
    const [paperYear, setPaperYear] = useState('');
    const [documentId, setDocumentId] = useState('');
    const [predictedDifficulty, setPredictedDifficulty] = useState('');

    const debouncedSearch = useDebounce(search.trim(), 300);

    // ── Modals State ──────────────────────────────────────────────────────────
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [deletingQuestion, setDeletingQuestion] = useState(null);
    const [topicModalQuestion, setTopicModalQuestion] = useState(null);
    const [detailQuestion, setDetailQuestion] = useState(null);
    const urlSuggest = searchParams.get('suggest') === '1';
    const [prevUrlSuggest, setPrevUrlSuggest] = useState(urlSuggest);
    const [showSuggestDrawer, setShowSuggestDrawer] = useState(() => urlSuggest);
    const [showPredictDialog, setShowPredictDialog] = useState(false);

    if (urlSuggest !== prevUrlSuggest) {
        setPrevUrlSuggest(urlSuggest);
        if (urlSuggest) {
            setShowSuggestDrawer(true);
        }
    }

    useEffect(() => {
        if (searchParams.get('suggest') === '1') {
            const next = new URLSearchParams(searchParams);
            next.delete('suggest');
            setSearchParams(next, { replace: true });
        }
    }, [searchParams, setSearchParams]);

    // ── Data Dependencies (Stage 02 & Stage 03) ───────────────────────────────
    // Load past-paper documents of this course (ready or processing)
    const { documents: pastPaperDocs = [] } = useReadyDocuments(courseId, 'past_paper', { status: 'any' });

    // Load syllabus topics of this course
    const { topics: courseTopics = [] } = useTopics(courseId);

    // ── Query Filters Object ──────────────────────────────────────────────────
    const apiPredictedDifficulty =
        predictedDifficulty === PREDICTED_DIFFICULTIES.EASY ||
        predictedDifficulty === PREDICTED_DIFFICULTIES.MEDIUM ||
        predictedDifficulty === PREDICTED_DIFFICULTIES.HARD
            ? predictedDifficulty
            : undefined;

    const filters = useMemo(
        () => ({
            page,
            limit: DEFAULT_PAGE_SIZE,
            search: debouncedSearch || undefined,
            review_status: reviewStatus || undefined,
            paper_year: paperYear ? Number(paperYear) : undefined,
            document_id: documentId || undefined,
            predicted_difficulty: apiPredictedDifficulty,
        }),
        [page, debouncedSearch, reviewStatus, paperYear, documentId, apiPredictedDifficulty]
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

    const unmappedReviewedCount = useMemo(() => {
        if (typeof stats?.reviewed_unmapped === 'number') {
            return stats.reviewed_unmapped;
        }
        return questions.filter((q) => {
            if (q.review_status !== REVIEW_STATUSES.REVIEWED) return false;
            if (Array.isArray(q.topics)) {
                return !q.topics.some((t) => t?.mapping_method !== 'ai_suggested');
            }
            return !q.topic_id;
        }).length;
    }, [questions, stats]);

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

    const handlePredictedDifficultyChange = (val) => {
        setPredictedDifficulty(val);
        setPage(1);
    };

    const handleClearFilters = () => {
        setSearch('');
        setReviewStatus('');
        setPaperYear('');
        setDocumentId('');
        setPredictedDifficulty('');
        setPage(1);
    };

    const hasActiveFilters = Boolean(
        search || reviewStatus || paperYear || documentId || predictedDifficulty
    );

    const displayedQuestions = useMemo(() => {
        if (predictedDifficulty === PREDICTED_DIFFICULTIES.NOT_PREDICTED) {
            return questions.filter((q) => !q.predicted_difficulty);
        }
        return questions;
    }, [questions, predictedDifficulty]);

    const displayedTotalCount =
        predictedDifficulty === PREDICTED_DIFFICULTIES.NOT_PREDICTED
            ? displayedQuestions.length
            : meta.total ?? questions.length;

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
            <div className="past-papers-workspace">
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
            </div>
        );
    }

    // ── Success state ─────────────────────────────────────────────────────────
    return (
        <div className="past-papers-workspace">
            {/* Header */}
            <PastPaperHeader
                onAddQuestion={() => setIsCreateOpen(true)}
                onUploadPastPaper={() => navigate(courseDocumentsPath)}
                onSuggestTopics={() => setShowSuggestDrawer(true)}
                onPredictDifficulty={() => setShowPredictDialog(true)}
            />

            {/* AI Review Banner */}
            <div className="pp-review-banner">
                <div>
                    <div className="d-flex align-items-center flex-wrap" style={{ gap: 10 }}>
                        <h2
                            className="mb-0"
                            style={{ fontSize: '15px', fontWeight: 700, color: '#11152D' }}
                        >
                            Past-Paper Question Extraction Review
                        </h2>
                        {stats.pending > 0 && (
                            <span
                                className="badge badge-soft-warning border border-warning-subtle rounded-pill"
                                style={{ padding: '3px 10px', fontSize: '12px', fontWeight: 600 }}
                            >
                                {stats.pending} to review
                            </span>
                        )}
                    </div>
                    <p
                        className="mb-0"
                        style={{ fontSize: '13px', color: '#626A80', marginTop: 4 }}
                    >
                        Only reviewed questions are used for practice drills &amp; insights.
                    </p>
                </div>

                {/* Segmented Review Status Filter Control */}
                <div className="pp-review-tabs" role="tablist" aria-label="Review status filter">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={!reviewStatus}
                        className={`pp-review-tab ${!reviewStatus ? 'is-active' : ''}`}
                        onClick={() => handleReviewStatusChange('')}
                    >
                        All ({stats.total})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={reviewStatus === REVIEW_STATUSES.PENDING}
                        className={`pp-review-tab ${reviewStatus === REVIEW_STATUSES.PENDING ? 'is-active' : ''}`}
                        onClick={() => handleReviewStatusChange(REVIEW_STATUSES.PENDING)}
                    >
                        Needs Review ({stats.pending})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={reviewStatus === REVIEW_STATUSES.REVIEWED}
                        className={`pp-review-tab ${reviewStatus === REVIEW_STATUSES.REVIEWED ? 'is-active' : ''}`}
                        onClick={() => handleReviewStatusChange(REVIEW_STATUSES.REVIEWED)}
                    >
                        Reviewed ({stats.reviewed})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={reviewStatus === REVIEW_STATUSES.REJECTED}
                        className={`pp-review-tab ${reviewStatus === REVIEW_STATUSES.REJECTED ? 'is-active' : ''}`}
                        onClick={() => handleReviewStatusChange(REVIEW_STATUSES.REJECTED)}
                    >
                        Rejected ({stats.rejected})
                    </button>
                </div>
            </div>

            {/* Stats row */}
            <PastPaperStats stats={stats} questions={questions} />

            {/* Pedagogical Grounding Note */}
            <PastPaperFrequencyNote
                unmappedReviewedCount={unmappedReviewedCount}
                onSuggestTopics={() => setShowSuggestDrawer(true)}
            />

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
                predictedDifficulty={predictedDifficulty}
                onPredictedDifficultyChange={handlePredictedDifficultyChange}
                onClearFilters={handleClearFilters}
                documents={pastPaperDocs}
                availableYears={availableYears}
                totalCount={displayedTotalCount}
                page={page}
                pageSize={DEFAULT_PAGE_SIZE}
            />

            {/* Questions Table / Mobile Cards */}
            <PastPaperTable
                courseId={courseId}
                questions={displayedQuestions}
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

            {/* AI Topic Suggestions Preview Drawer (Stage V4-A) */}
            <SuggestTopicsDrawer
                show={showSuggestDrawer}
                onClose={() => setShowSuggestDrawer(false)}
                courseId={courseId}
            />

            {/* ML Difficulty Prediction Modal (Stage V5) */}
            <PredictDifficultyDialog
                show={showPredictDialog}
                onClose={() => setShowPredictDialog(false)}
                courseId={courseId}
                questions={questions}
            />
        </div>
    );
}
