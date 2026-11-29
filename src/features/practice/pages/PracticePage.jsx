import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import PracticeHeader from '../components/PracticeHeader';
import PracticeQuestionBank from '../components/PracticeQuestionBank';
import PracticeSetupForm from '../components/PracticeSetupForm';
import PastPaperPracticeList from '../components/PastPaperPracticeList';
import BranchPracticeSetup from '../components/BranchPracticeSetup';
import AttemptHistoryList from '../components/AttemptHistoryList';
import IncorrectReviewList from '../components/IncorrectReviewList';
import PracticeSessionRunner from '../components/PracticeSessionRunner';
import PracticeSessionResults from '../components/PracticeSessionResults';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import { useTopics } from '@/features/syllabus/hooks/useTopics';
import { useReadyDocuments } from '@/features/documents/hooks/useReadyDocuments';
import { useAiQuota } from '@/hooks/useAiQuota';
import { usePracticeQuestions } from '../hooks/usePracticeQuestions';
import { useGenerateFormatQuestions } from '../hooks/useGenerateFormatQuestions';
import { usePastPaperQuestions } from '../hooks/usePastPaperQuestions';
import { useStartPastPaperSession } from '../hooks/useStartPastPaperSession';
import { useStartBranchSession } from '../hooks/useStartBranchSession';
import { useStartPracticeSession } from '../hooks/useStartPracticeSession';
import {
    usePracticeAttempts,
    useIncorrectPracticeAttempts,
} from '../hooks/usePracticeHistory';
import { usePracticeSessionState } from '../hooks/usePracticeSessionState';
import { practiceKeys } from '../hooks/practiceKeys';
import { practiceService } from '../services/practice.service';
import { PRACTICE_MODES, QUESTION_TYPES, getQuestionType } from '../constants';
import { getAiErrorMessage } from '@/utils/aiErrors';

const VALID_MODES = new Set(Object.values(PRACTICE_MODES));
const PRACTICE_VIEWS = Object.freeze({
    PRACTICE: 'practice',
    HISTORY: 'history',
    MISTAKES: 'mistakes',
});
const VALID_VIEWS = new Set(Object.values(PRACTICE_VIEWS));

/**
 * PracticePage - Course Practice & Drill workspace (Stages 7, F9 & F10).
 * Supports 3 modes: Generated Practice, Past-Paper Practice, and Branch (DFS) Practice.
 */
export default function PracticePage() {
    const { courseId } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const queryClient = useQueryClient();

    const urlView = searchParams.get('view');
    const activeView = VALID_VIEWS.has(urlView) ? urlView : PRACTICE_VIEWS.PRACTICE;
    const urlMode = searchParams.get('mode');
    const activeMode = VALID_MODES.has(urlMode) ? urlMode : PRACTICE_MODES.GENERATED;
    const initialTopicId = searchParams.get('topic') || searchParams.get('topicId') || '';

    // Modals & local selection
    const [showGenerateModal, setShowGenerateModal] = useState(false);
    const [showExitConfirm, setShowExitConfirm] = useState(false);
    const [selectedTopicFilter, setSelectedTopicFilter] = useState(initialTopicId);
    const [pastPaperTopicFilter, setPastPaperTopicFilter] = useState('');
    const [prevInitialTopicId, setPrevInitialTopicId] = useState(initialTopicId);
    const [selectedQuestionIds, setSelectedQuestionIds] = useState(new Set());
    const [selectedPastPaperIds, setSelectedPastPaperIds] = useState(new Set());
    const [isStartingSession, setIsStartingSession] = useState(false);
    const [isSubmittingAttempt, setIsSubmittingAttempt] = useState(false);
    const [historyPage, setHistoryPage] = useState(1);
    const [mistakesPage, setMistakesPage] = useState(1);

    if (initialTopicId !== prevInitialTopicId) {
        setPrevInitialTopicId(initialTopicId);
        setSelectedTopicFilter(initialTopicId);
    }

    // Data dependencies
    const { topics = [] } = useTopics(courseId);
    const { documents: readyDocuments = [] } = useReadyDocuments(courseId);
    const remainingQuota = useAiQuota();
    const isQuotaExhausted = remainingQuota === 0;

    const {
        questions = [],
        isLoading: isLoadingQuestions,
        refetch: refetchQuestions,
    } = usePracticeQuestions(courseId, selectedTopicFilter || null);

    // Practice session coordinator
    const sessionState = usePracticeSessionState(courseId);
    const {
        session,
        isInSession,
        isCompleted,
        currentIndex,
        currentQuestion,
        currentAttempt,
        hasAnsweredCurrent,
        selectedOptionId,
        selectOption,
        recordAttempt,
        goToNext,
        goToPrevious,
        goToIndex,
        initSession,
        exitSession,
        attempts,
    } = sessionState;

    // Past-paper data & mutations (Stage 10A)
    const {
        questions: pastPaperQuestions = [],
        total: pastPaperTotal = 0,
        isLoading: isLoadingPastPaper,
        isError: isPastPaperError,
        error: pastPaperError,
        refetch: refetchPastPaper,
    } = usePastPaperQuestions(courseId, pastPaperTopicFilter || null, {
        enabled: activeMode === PRACTICE_MODES.PAST_PAPER && !isInSession,
    });

    const startPastPaperMutation = useStartPastPaperSession(courseId);
    const startBranchMutation = useStartBranchSession(courseId, {
        suppressErrorToast: true,
    });
    const startMistakeSessionMutation = useStartPracticeSession(courseId);

    // Phase 11B: Attempt History & Incorrect Mistake Review queries
    const attemptsHistoryQuery = usePracticeAttempts(
        courseId,
        { page: historyPage, limit: 15 },
        { enabled: !isInSession && activeView === PRACTICE_VIEWS.HISTORY },
    );
    const incorrectHistoryQuery = useIncorrectPracticeAttempts(
        courseId,
        { page: mistakesPage, limit: 15 },
        { enabled: !isInSession },
    );
    const incorrectTotalCount = incorrectHistoryQuery.data?.meta?.total ?? 0;

    // Format-aware question generation mutation
    const generateMutation = useGenerateFormatQuestions(courseId, {
        onSuccess: () => {
            refetchQuestions();
        },
    });

    const handleModeChange = (nextMode) => {
        if (isInSession) return;
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set('mode', nextMode);
        setSearchParams(nextParams, { replace: true });
        startBranchMutation.reset();
    };

    const handleSwitchToGenerateFromBranch = (topicId) => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set('mode', PRACTICE_MODES.GENERATED);
        if (topicId) {
            nextParams.set('topic', topicId);
            setSelectedTopicFilter(topicId);
        }
        setSearchParams(nextParams, { replace: true });
        startBranchMutation.reset();
        setShowGenerateModal(true);
    };

    // Selection helpers (Generated)
    const handleToggleSelect = (questionId) => {
        setSelectedQuestionIds((prev) => {
            const next = new Set(prev);
            if (next.has(questionId)) next.delete(questionId);
            else next.add(questionId);
            return next;
        });
    };

    // Selection helpers (Past-Paper)
    const handleTogglePastPaperSelect = (questionId) => {
        setSelectedPastPaperIds((prev) => {
            const next = new Set(prev);
            if (next.has(questionId)) next.delete(questionId);
            else next.add(questionId);
            return next;
        });
    };

    // Start Generated / Format session
    const startSessionWithQuestions = async (questionIds, topicId = null) => {
        setIsStartingSession(true);
        try {
            const hasNonMcq = questionIds.some((id) => {
                const q =
                    questions.find((item) => item.id === id) ||
                    session?.questions?.find((item) => item.id === id);
                if (!q) return false;
                const type = getQuestionType(q);
                return type !== QUESTION_TYPES.MCQ && type !== 'unknown';
            });

            const payload = {
                question_ids: questionIds,
                topic_id: topicId,
            };

            const sessionData = hasNonMcq
                ? await practiceService.startFormatSession(courseId, payload)
                : await practiceService.startSession(courseId, payload);

            initSession(
                hasNonMcq
                    ? { ...sessionData, practice_type: 'format' }
                    : sessionData
            );
            setSelectedQuestionIds(new Set());
            toast.success(`Practice session started with ${sessionData.total_questions} questions!`);
        } catch (err) {
            toast.error(getAiErrorMessage(err) || 'Failed to start practice session.');
        } finally {
            setIsStartingSession(false);
        }
    };

    const handleStartSession = async () => {
        if (selectedQuestionIds.size === 0 || isStartingSession) return;
        await startSessionWithQuestions(
            Array.from(selectedQuestionIds),
            selectedTopicFilter || null
        );
    };

    const handleQuickPractice = async (questionId) => {
        if (isStartingSession) return;
        await startSessionWithQuestions([questionId], null);
    };

    // Start Past-Paper session (Stage 10A)
    const handleStartPastPaperSession = async () => {
        if (selectedPastPaperIds.size === 0 || startPastPaperMutation.isPending) return;
        try {
            const data = await startPastPaperMutation.mutateAsync({
                question_ids: Array.from(selectedPastPaperIds),
                topic_id: pastPaperTopicFilter || null,
            });

            // Enrich session questions with question_number, document_title & topics from list
            const metaById = new Map(pastPaperQuestions.map((q) => [q.id, q]));
            const enrichedQuestions = (data.questions || []).map((q) => {
                const meta = metaById.get(q.id);
                return meta
                    ? {
                          ...q,
                          question_number: meta.question_number,
                          document_title: meta.document_title,
                          topics: meta.topics,
                      }
                    : q;
            });

            initSession({ ...data, questions: enrichedQuestions });
            setSelectedPastPaperIds(new Set());
            toast.success(`Past-paper session started with ${data.total_questions} questions!`);
        } catch {
            // Toast handled by useStartPastPaperSession
        }
    };

    // Start Branch (DFS) session (Stage 10B)
    const handleStartBranchSession = async (values) => {
        if (startBranchMutation.isPending) return;
        try {
            const data = await startBranchMutation.mutateAsync({
                topicId: values.topic_id,
                max_questions_per_topic: values.max_questions_per_topic,
                max_total_questions: values.max_total_questions,
            });
            initSession(data);
            toast.success(`Branch session started with ${data.total_questions} questions!`);
        } catch (err) {
            const msg = getAiErrorMessage(err) || 'Could not start branch practice session.';
            if (!msg.toLowerCase().includes('no generated practice questions')) {
                toast.error(msg);
            }
        }
    };

    // Submit question attempt in active session (Generated, Past-Paper, or Branch)
    const handleSubmitAttempt = async (attemptPayload) => {
        if (!session?.session_id || isSubmittingAttempt) return;
        setIsSubmittingAttempt(true);
        try {
            const isPastPaper = session.practice_type === 'past_paper';
            const isFormatSession =
                session.practice_type === 'format' ||
                (Array.isArray(session.questions) &&
                    session.questions.some((q) => {
                        const type = getQuestionType(q);
                        return type !== QUESTION_TYPES.MCQ && type !== 'unknown';
                    }));
            const isWritten = Boolean(attemptPayload.response_text);
            const currentType = getQuestionType(currentQuestion);
            const isNonMcq =
                currentQuestion &&
                currentType !== QUESTION_TYPES.MCQ &&
                currentType !== 'unknown';

            let result;
            if (isPastPaper) {
                result = await practiceService.submitPastPaperAttempt(
                    courseId,
                    session.session_id,
                    {
                        question_id: attemptPayload.question_id,
                        response_text: attemptPayload.response_text,
                        response_time_seconds: attemptPayload.response_time_seconds,
                    }
                );
            } else if (isFormatSession || isWritten || isNonMcq) {
                result = await practiceService.submitFormatAttempt(
                    courseId,
                    session.session_id,
                    attemptPayload
                );
            } else {
                result = await practiceService.submitAttempt(
                    courseId,
                    session.session_id,
                    attemptPayload
                );
            }

            recordAttempt(
                attemptPayload.question_id,
                result,
                attemptPayload.selected_option_id || null,
                attemptPayload.response_text || null
            );

            queryClient.invalidateQueries({
                queryKey: [...practiceKeys.course(courseId), 'attempts'],
            });
            queryClient.invalidateQueries({
                queryKey: [...practiceKeys.course(courseId), 'incorrect'],
            });
        } catch (err) {
            toast.error(getAiErrorMessage(err) || 'Could not submit attempt. Please try again.');
        } finally {
            setIsSubmittingAttempt(false);
        }
    };

    const handleRequestExit = () => {
        if (isInSession && !isCompleted) {
            setShowExitConfirm(true);
        } else {
            exitSession();
        }
    };

    const handleConfirmExit = () => {
        setShowExitConfirm(false);
        exitSession();
    };

    const handlePractiseTopic = (topicId) => {
        exitSession();
        const nextParams = {
            view: PRACTICE_VIEWS.PRACTICE,
            mode: PRACTICE_MODES.GENERATED,
        };
        if (topicId) {
            nextParams.topic = topicId;
        }
        setSearchParams(nextParams);
    };

    const handleViewChange = (nextView) => {
        const nextParams = { view: nextView };
        if (nextView === PRACTICE_VIEWS.PRACTICE) {
            nextParams.mode = activeMode;
            if (initialTopicId) nextParams.topic = initialTopicId;
        }
        setSearchParams(nextParams);
    };

    const handlePractiseMistakes = async (questionIds) => {
        const boundedIds = Array.from(new Set(questionIds)).slice(0, 50);
        if (boundedIds.length === 0 || isStartingSession || startMistakeSessionMutation.isPending) return;
        const mistakeItems = incorrectHistoryQuery.data?.items || [];
        const hasNonMcq = boundedIds.some((id) => {
            const item = mistakeItems.find(
                (entry) => (entry.question?.id || entry.question_id) === id
            );
            if (!item?.question) return false;
            const type = getQuestionType(item.question);
            return type !== QUESTION_TYPES.MCQ && type !== 'unknown';
        });
        if (hasNonMcq) {
            await startSessionWithQuestions(boundedIds, null);
            return;
        }
        try {
            const data = await startMistakeSessionMutation.mutateAsync({
                question_ids: boundedIds,
            });
            initSession(data);
            toast.success(`Mistake drill started with ${data.total_questions} questions!`);
        } catch {
            // Error toast handled by useStartPracticeSession
        }
    };

    const handleRestartSession = async () => {
        if (!session?.questions?.length || isStartingSession) return;
        if (session.practice_type === 'past_paper') {
            try {
                const data = await startPastPaperMutation.mutateAsync({
                    question_ids: session.questions.map((q) => q.id),
                });
                const metaById = new Map(session.questions.map((q) => [q.id, q]));
                initSession({
                    ...data,
                    questions: (data.questions || []).map((q) => ({
                        ...metaById.get(q.id),
                        ...q,
                    })),
                });
            } catch {
                // handled by mutation
            }
            return;
        }
        const questionIds = session.questions.map((q) => q.id);
        await startSessionWithQuestions(questionIds, null);
    };

    return (
        <div className="practice-workspace">
            {/* Phase 11B: Secondary View Switcher (Practice Modes / Attempt History / Review Mistakes) */}
            {!isInSession && (
                <div className="practice-view-nav" role="tablist" aria-label="Practice workspace views">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeView === PRACTICE_VIEWS.PRACTICE}
                        onClick={() => handleViewChange(PRACTICE_VIEWS.PRACTICE)}
                        className={`practice-view-pill ${
                            activeView === PRACTICE_VIEWS.PRACTICE ? 'is-active' : ''
                        }`}
                    >
                        <i className="bi bi-lightning-charge" aria-hidden="true" />
                        <span>Practice Modes</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeView === PRACTICE_VIEWS.HISTORY}
                        onClick={() => handleViewChange(PRACTICE_VIEWS.HISTORY)}
                        className={`practice-view-pill ${
                            activeView === PRACTICE_VIEWS.HISTORY ? 'is-active' : ''
                        }`}
                    >
                        <i className="bi bi-clock-history" aria-hidden="true" />
                        <span>Attempt History</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeView === PRACTICE_VIEWS.MISTAKES}
                        onClick={() => handleViewChange(PRACTICE_VIEWS.MISTAKES)}
                        className={`practice-view-pill ${
                            activeView === PRACTICE_VIEWS.MISTAKES ? 'is-active' : ''
                        }`}
                    >
                        <i className="bi bi-exclamation-circle" aria-hidden="true" />
                        <span>Review Mistakes</span>
                        {incorrectTotalCount > 0 && (
                            <span className="practice-view-count">{incorrectTotalCount}</span>
                        )}
                    </button>
                </div>
            )}

            {/* Mode Switcher Bar (shown outside active session in Practice Modes view) */}
            {!isInSession && activeView === PRACTICE_VIEWS.PRACTICE && (
                <div className="practice-mode-switcher" role="tablist" aria-label="Practice modes">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeMode === PRACTICE_MODES.GENERATED}
                        className={`practice-mode-tab ${
                            activeMode === PRACTICE_MODES.GENERATED ? 'is-active' : ''
                        }`}
                        onClick={() => handleModeChange(PRACTICE_MODES.GENERATED)}
                    >
                        <div className="practice-mode-icon">
                            <i className="bi bi-stars fs-6" aria-hidden="true" />
                        </div>
                        <div className="practice-mode-text">
                            <div className="d-flex align-items-center gap-2">
                                <span className="practice-mode-title text-truncate">
                                    Generated Practice
                                </span>
                                <span className="badge badge-soft-primary rounded-pill text-3xs px-2 py-0.5 fw-semibold flex-shrink-0">
                                    AI Synth
                                </span>
                            </div>
                            <p className="practice-mode-desc">
                                Format-aware AI practice from slides and notes
                            </p>
                        </div>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeMode === PRACTICE_MODES.PAST_PAPER}
                        className={`practice-mode-tab ${
                            activeMode === PRACTICE_MODES.PAST_PAPER ? 'is-active' : ''
                        }`}
                        onClick={() => handleModeChange(PRACTICE_MODES.PAST_PAPER)}
                    >
                        <div className="practice-mode-icon">
                            <i className="bi bi-journal-text fs-6" aria-hidden="true" />
                        </div>
                        <div className="practice-mode-text">
                            <div className="d-flex align-items-center gap-2">
                                <span className="practice-mode-title text-truncate">
                                    Past-Paper Practice
                                </span>
                                <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-3xs px-2 py-0.5 fw-semibold flex-shrink-0">
                                    Official Exams
                                </span>
                            </div>
                            <p className="practice-mode-desc">
                                Solve verified questions from university past exams
                            </p>
                        </div>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeMode === PRACTICE_MODES.BRANCH}
                        className={`practice-mode-tab is-branch ${
                            activeMode === PRACTICE_MODES.BRANCH ? 'is-active' : ''
                        }`}
                        onClick={() => handleModeChange(PRACTICE_MODES.BRANCH)}
                    >
                        <div className="practice-mode-icon">
                            <i className="bi bi-diagram-3 fs-6" aria-hidden="true" />
                        </div>
                        <div className="practice-mode-text">
                            <div className="d-flex align-items-center gap-2">
                                <span className="practice-mode-title text-truncate">
                                    Branch Practice
                                </span>
                                <span className="badge branch-badge-soft rounded-pill text-3xs px-2 py-0.5 fw-semibold flex-shrink-0">
                                    DFS Graph
                                </span>
                            </div>
                            <p className="practice-mode-desc">
                                Practise a syllabus topic and all subtopics via DFS
                            </p>
                        </div>
                    </button>
                </div>
            )}

            {/* Active Session Runner or Results */}
            {isInSession ? (
                isCompleted ? (
                    <PracticeSessionResults
                        courseId={courseId}
                        session={session}
                        attempts={attempts}
                        onRestart={handleRestartSession}
                        onExit={exitSession}
                        onPractiseTopic={handlePractiseTopic}
                    />
                ) : (
                    <PracticeSessionRunner
                        courseId={courseId}
                        session={session}
                        currentIndex={currentIndex}
                        currentQuestion={currentQuestion}
                        selectedOptionId={selectedOptionId}
                        onSelectOption={selectOption}
                        hasAnsweredCurrent={hasAnsweredCurrent}
                        currentAttempt={currentAttempt}
                        onSubmitAttempt={handleSubmitAttempt}
                        isSubmitting={isSubmittingAttempt}
                        onNextQuestion={goToNext}
                        onPrevQuestion={goToPrevious}
                        onSelectIndex={goToIndex}
                        onExitSession={handleRequestExit}
                        onPractiseTopic={handlePractiseTopic}
                        attempts={attempts}
                    />
                )
            ) : activeView === PRACTICE_VIEWS.HISTORY ? (
                <AttemptHistoryList
                    items={attemptsHistoryQuery.data?.items || []}
                    meta={attemptsHistoryQuery.data?.meta || null}
                    isLoading={attemptsHistoryQuery.isLoading}
                    isError={attemptsHistoryQuery.isError}
                    error={attemptsHistoryQuery.error}
                    onRetry={attemptsHistoryQuery.refetch}
                    onPageChange={setHistoryPage}
                    onGoToPractice={() => handleViewChange(PRACTICE_VIEWS.PRACTICE)}
                />
            ) : activeView === PRACTICE_VIEWS.MISTAKES ? (
                <IncorrectReviewList
                    items={incorrectHistoryQuery.data?.items || []}
                    meta={incorrectHistoryQuery.data?.meta || null}
                    isLoading={incorrectHistoryQuery.isLoading}
                    isError={incorrectHistoryQuery.isError}
                    error={incorrectHistoryQuery.error}
                    onRetry={incorrectHistoryQuery.refetch}
                    onPageChange={setMistakesPage}
                    onPractiseMistakes={handlePractiseMistakes}
                    isStartingSession={startMistakeSessionMutation.isPending}
                    onGoToPractice={() => handleViewChange(PRACTICE_VIEWS.PRACTICE)}
                />
            ) : activeMode === PRACTICE_MODES.PAST_PAPER ? (
                <PastPaperPracticeList
                    courseId={courseId}
                    questions={pastPaperQuestions}
                    total={pastPaperTotal}
                    isLoading={isLoadingPastPaper}
                    isError={isPastPaperError}
                    error={pastPaperError}
                    onRetry={refetchPastPaper}
                    topics={topics}
                    selectedTopicId={pastPaperTopicFilter}
                    onSelectTopic={setPastPaperTopicFilter}
                    selectedIds={selectedPastPaperIds}
                    onToggleSelect={handleTogglePastPaperSelect}
                    onSelectAll={(ids) => setSelectedPastPaperIds(new Set(ids))}
                    onClearSelect={() => setSelectedPastPaperIds(new Set())}
                    onStartSession={handleStartPastPaperSession}
                    isStarting={startPastPaperMutation.isPending}
                />
            ) : activeMode === PRACTICE_MODES.BRANCH ? (
                <BranchPracticeSetup
                    topics={topics}
                    initialTopicId={initialTopicId}
                    onStartBranch={handleStartBranchSession}
                    isStarting={startBranchMutation.isPending}
                    branchError={startBranchMutation.error}
                    onSwitchToGenerate={handleSwitchToGenerateFromBranch}
                />
            ) : (
                <>
                    <PracticeHeader
                        isInSession={isInSession}
                        onOpenGenerate={() => setShowGenerateModal(true)}
                        onExitSession={handleRequestExit}
                        bankCount={questions.length}
                        isQuotaExhausted={isQuotaExhausted}
                    />
                    {isQuotaExhausted && (
                        <div className="cm-quota-banner mb-3" role="status">
                            <i className="bi bi-info-circle-fill flex-shrink-0" aria-hidden="true" />
                            <span>
                                Daily AI limit reached (0 requests left today). Generating new questions is paused until daily reset, while existing question banks and attempt history remain accessible.
                            </span>
                        </div>
                    )}
                    <PracticeQuestionBank
                        questions={questions}
                        isLoading={isLoadingQuestions}
                        topics={topics}
                        selectedTopicId={selectedTopicFilter}
                        onSelectTopic={setSelectedTopicFilter}
                        selectedIds={selectedQuestionIds}
                        onToggleSelect={handleToggleSelect}
                        onSelectAll={(ids) => setSelectedQuestionIds(new Set(ids))}
                        onClearSelect={() => setSelectedQuestionIds(new Set())}
                        onStartSession={handleStartSession}
                        onOpenGenerate={() => setShowGenerateModal(true)}
                        onQuickPractice={handleQuickPractice}
                        isStarting={isStartingSession}
                    />
                </>
            )}

            {/* Modal: Generate Practice Questions Dialog */}
            <PracticeSetupForm
                show={showGenerateModal}
                onHide={() => setShowGenerateModal(false)}
                courseId={courseId}
                topics={topics}
                readyDocuments={readyDocuments}
                initialTopicId={selectedTopicFilter}
                onGenerate={(values) => generateMutation.mutateAsync(values)}
                isLoading={generateMutation.isPending}
                isQuotaExhausted={isQuotaExhausted}
            />

            {/* Exit Practice Confirmation Dialog */}
            <ConfirmDialog
                show={showExitConfirm}
                onHide={() => setShowExitConfirm(false)}
                onConfirm={handleConfirmExit}
                title="Exit Practice Session?"
                message="You have an active practice session. If you leave now, your current session progress will be lost."
                confirmText="Exit Session"
                cancelText="Keep Practising"
                variant="danger"
            />
        </div>
    );
}
