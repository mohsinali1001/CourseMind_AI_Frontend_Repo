import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import PracticeHeader from '../components/PracticeHeader';
import PracticeQuestionBank from '../components/PracticeQuestionBank';
import PracticeSetupForm from '../components/PracticeSetupForm';
import PracticeSessionRunner from '../components/PracticeSessionRunner';
import PracticeSessionResults from '../components/PracticeSessionResults';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import { useTopics } from '@/features/syllabus/hooks/useTopics';
import { useReadyDocuments } from '@/features/documents/hooks/useReadyDocuments';
import { usePracticeQuestions } from '../hooks/usePracticeQuestions';
import { useGenerateFormatQuestions } from '../hooks/useGenerateFormatQuestions';
import { usePracticeSessionState } from '../hooks/usePracticeSessionState';
import { practiceService } from '../services/practice.service';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * PracticePage - Course Practice & Drill workspace with Format-Aware Questions (Stage 7 & Stage F9).
 * Supports Multiple Choice, True / False, Short Answer, and Long Answer formats.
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
    const [isStartingSession, setIsStartingSession] = useState(false);
    const [isSubmittingAttempt, setIsSubmittingAttempt] = useState(false);

    // Sync initial topic param if changed in URL
    if (initialTopicId !== prevInitialTopicId) {
        setPrevInitialTopicId(initialTopicId);
        setSelectedTopicFilter(initialTopicId);
    }

    // Data dependencies (Stages 2, 3 & 7)
    const { topics = [] } = useTopics(courseId);
    const { documents: readyDocuments = [] } = useReadyDocuments(courseId);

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

    // Format-aware question generation mutation
    const generateMutation = useGenerateFormatQuestions(courseId, {
        onSuccess: () => {
            refetchQuestions();
        },
    });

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

    // Helper to start session using format-aware endpoint when appropriate
    const startSessionWithQuestions = async (questionIds, topicId = null) => {
        setIsStartingSession(true);
        try {
            const hasNonMcq = questionIds.some((id) => {
                const q = questions.find((item) => item.id === id);
                return q && q.question_type && q.question_type !== 'mcq';
            });

            const payload = {
                question_ids: questionIds,
                topic_id: topicId,
            };

            let sessionData;
            if (hasNonMcq) {
                sessionData = await practiceService.startFormatSession(courseId, payload);
            } else {
                sessionData = await practiceService.startSession(courseId, payload);
            }

            initSession(sessionData);
            setSelectedQuestionIds(new Set());
            toast.success(`Practice session started with ${sessionData.total_questions} questions!`);
        } catch (err) {
            toast.error(getErrorMessage(err, 'Failed to start practice session.'));
        } finally {
            setIsStartingSession(false);
        }
    };

    // Start multi-question practice session
    const handleStartSession = async () => {
        if (selectedQuestionIds.size === 0 || isStartingSession) return;
        await startSessionWithQuestions(
            Array.from(selectedQuestionIds),
            selectedTopicFilter || null
        );
    };

    // Quick start 1-question practice session
    const handleQuickPractice = async (questionId) => {
        if (isStartingSession) return;
        await startSessionWithQuestions([questionId], null);
    };

    // Submit question attempt in active session (format-aware)
    const handleSubmitAttempt = async (attemptPayload) => {
        if (!session?.session_id || isSubmittingAttempt) return;
        setIsSubmittingAttempt(true);
        try {
            const isWritten = Boolean(attemptPayload.response_text);
            const isNonMcq = currentQuestion && currentQuestion.question_type && currentQuestion.question_type !== 'mcq';

            let result;
            if (isWritten || isNonMcq) {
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
        } catch (err) {
            toast.error(getErrorMessage(err, 'Could not submit attempt. Please try again.'));
        } finally {
            setIsSubmittingAttempt(false);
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
        if (!session?.questions?.length || isStartingSession) return;
        const questionIds = session.questions.map((q) => q.id);
        await startSessionWithQuestions(questionIds, null);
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
                        isSubmitting={isSubmittingAttempt}
                        onNextQuestion={goToNext}
                        onPrevQuestion={goToPrevious}
                        onSelectIndex={goToIndex}
                        onExitSession={handleRequestExit}
                        attempts={attempts}
                    />
                )
            ) : (
                <PracticeQuestionBank
                    questions={questions}
                    isLoading={isLoadingQuestions}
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
                    isStarting={isStartingSession}
                />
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
