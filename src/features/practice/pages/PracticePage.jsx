import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import PracticeHeader from '../components/PracticeHeader';
import PracticeQuestionBank from '../components/PracticeQuestionBank';
import PracticeSetupForm from '../components/PracticeSetupForm';
import PracticeSessionRunner from '../components/PracticeSessionRunner';
import PracticeSessionResults from '../components/PracticeSessionResults';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import { useTopics } from '@/features/syllabus/hooks/useTopics';
import { useReadyDocuments } from '@/features/documents/hooks/useReadyDocuments';
import { usePracticeQuestions } from '../hooks/usePracticeQuestions';
import { useGenerateQuestions } from '../hooks/useGenerateQuestions';
import { useStartPracticeSession } from '../hooks/useStartPracticeSession';
import { useSubmitAttempt } from '../hooks/useSubmitAttempt';
import { usePracticeSessionState } from '../hooks/usePracticeSessionState';

/**
 * PracticePage - Course MCQ practice workspace (Stage 7).
 */
export default function PracticePage() {
    const { courseId } = useParams();
    const [searchParams] = useSearchParams();
    const initialTopicId = searchParams.get('topicId') || '';

    // Modals & local selection
    const [showGenerateModal, setShowGenerateModal] = useState(false);
    const [showExitConfirm, setShowExitConfirm] = useState(false);
    const [selectedTopicFilter, setSelectedTopicFilter] = useState(initialTopicId);
    const [prevInitialTopicId, setPrevInitialTopicId] = useState(initialTopicId);
    const [selectedQuestionIds, setSelectedQuestionIds] = useState(new Set());

    // Sync initial topic param if changed in URL
    if (initialTopicId !== prevInitialTopicId) {
        setPrevInitialTopicId(initialTopicId);
        setSelectedTopicFilter(initialTopicId);
    }

    // Data dependencies (Stages 2, 3 & 7)
    const { topics = [], isLoading: isLoadingTopics } = useTopics(courseId);
    const { documents: readyDocuments = [], isLoading: isLoadingDocs } = useReadyDocuments(courseId);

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
        initSession,
        exitSession,
        attempts,
    } = sessionState;

    // Mutations
    const generateMutation = useGenerateQuestions(courseId, {
        onSuccess: () => {
            refetchQuestions();
        },
    });

    const startSessionMutation = useStartPracticeSession(courseId);
    const submitAttemptMutation = useSubmitAttempt(courseId, session?.session_id);

    // Toggle question selection
    const handleToggleSelect = (questionId) => {
        setSelectedQuestionIds((prev) => {
            const next = new Set(prev);
            if (next.has(questionId)) {
                next.delete(questionId);
            } else {
                next.add(questionId);
            }
            return next;
        });
    };

    const handleSelectAll = (ids) => {
        setSelectedQuestionIds(new Set(ids));
    };

    const handleClearSelect = () => {
        setSelectedQuestionIds(new Set());
    };

    // Start multi-question practice session
    const handleStartSession = async () => {
        if (selectedQuestionIds.size === 0) return;
        const payload = {
            question_ids: Array.from(selectedQuestionIds),
            topic_id: selectedTopicFilter || null,
        };

        try {
            const sessionData = await startSessionMutation.mutateAsync(payload);
            initSession(sessionData);
        } catch {
            // error handled by hook toast
        }
    };

    // Quick start 1-question practice session
    const handleQuickPractice = async (questionId) => {
        const payload = {
            question_ids: [questionId],
            topic_id: null,
        };

        try {
            const sessionData = await startSessionMutation.mutateAsync(payload);
            initSession(sessionData);
        } catch {
            // error handled by hook toast
        }
    };

    // Submit question attempt in active session
    const handleSubmitAttempt = async (attemptPayload) => {
        try {
            const result = await submitAttemptMutation.mutateAsync(attemptPayload);
            recordAttempt(attemptPayload.question_id, result, attemptPayload.selected_option_id);
        } catch {
            // error handled by hook toast
        }
    };

    // Exit session handler with confirmation if quiz in-progress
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

    // Restart practice session with same questions
    const handleRestartSession = async () => {
        if (!session?.questions?.length) return;
        const questionIds = session.questions.map((q) => q.id);
        try {
            const newSession = await startSessionMutation.mutateAsync({
                question_ids: questionIds,
                topic_id: null,
            });
            initSession(newSession);
        } catch {
            // error handled by hook toast
        }
    };

    return (
        <div className="practice-workspace">
            {/* Header Strip */}
            <PracticeHeader
                isInSession={isInSession}
                onOpenGenerate={() => setShowGenerateModal(true)}
                onExitSession={handleRequestExit}
                bankCount={questions.length}
            />

            {/* View Mode Switching: Runner / Results / Bank */}
            {isInSession ? (
                isCompleted ? (
                    <PracticeSessionResults
                        courseId={courseId}
                        session={session}
                        attempts={attempts}
                        onRestart={handleRestartSession}
                        onExit={exitSession}
                    />
                ) : (
                    <PracticeSessionRunner
                        session={session}
                        currentIndex={currentIndex}
                        currentQuestion={currentQuestion}
                        selectedOptionId={selectedOptionId}
                        onSelectOption={selectOption}
                        hasAnsweredCurrent={hasAnsweredCurrent}
                        currentAttempt={currentAttempt}
                        onSubmitAttempt={handleSubmitAttempt}
                        isSubmitting={submitAttemptMutation.isPending}
                        onNextQuestion={goToNext}
                        onExitSession={handleRequestExit}
                        attempts={attempts}
                    />
                )
            ) : (
                <PracticeQuestionBank
                    questions={questions}
                    isLoading={isLoadingQuestions || isLoadingTopics || isLoadingDocs}
                    topics={topics}
                    selectedTopicId={selectedTopicFilter}
                    onSelectTopic={setSelectedTopicFilter}
                    selectedIds={selectedQuestionIds}
                    onToggleSelect={handleToggleSelect}
                    onSelectAll={handleSelectAll}
                    onClearSelect={handleClearSelect}
                    onStartSession={handleStartSession}
                    onOpenGenerate={() => setShowGenerateModal(true)}
                    onQuickPractice={handleQuickPractice}
                    isStarting={startSessionMutation.isPending}
                />
            )}

            {/* MCQ Generation Modal */}
            <PracticeSetupForm
                show={showGenerateModal}
                onHide={() => setShowGenerateModal(false)}
                courseId={courseId}
                topics={topics}
                readyDocuments={readyDocuments}
                initialTopicId={selectedTopicFilter || initialTopicId}
                onGenerate={generateMutation.mutateAsync}
                isLoading={generateMutation.isPending}
            />

            {/* Exit Confirmation Dialog */}
            <ConfirmDialog
                show={showExitConfirm}
                onHide={() => setShowExitConfirm(false)}
                onConfirm={handleConfirmExit}
                title="Exit Practice Session?"
                message="You have an active session in progress. If you exit now, your current session progress will be lost."
                confirmText="Exit Session"
                cancelText="Keep Practising"
                confirmVariant="danger"
            />
        </div>
    );
}
