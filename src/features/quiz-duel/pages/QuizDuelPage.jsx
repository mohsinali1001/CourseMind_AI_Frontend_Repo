import { useState, useMemo } from 'react';
import { useParams } from 'react-router';
import QuizDuelHeader from '../components/QuizDuelHeader';
import QuizDuelScoreboard from '../components/QuizDuelScoreboard';
import QuizDuelBoard from '../components/QuizDuelBoard';
import QuizDuelQuestionPanel from '../components/QuizDuelQuestionPanel';
import QuizDuelSetup from '../components/QuizDuelSetup';
import QuizDuelResults from '../components/QuizDuelResults';
import QuizDuelSkeleton from '../components/QuizDuelSkeleton';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import { useTopics } from '@/features/syllabus/hooks/useTopics';
import { usePracticeQuestions } from '@/features/practice/hooks/usePracticeQuestions';
import { useQuizDuelSession } from '../hooks/useQuizDuelSession';
import { useStartQuizDuel } from '../hooks/useStartQuizDuel';
import { useSubmitQuizDuelAnswer } from '../hooks/useSubmitQuizDuelAnswer';
import { GAME_STATUS } from '../constants';

/**
 * QuizDuelPage - Master workspace for Stage 9: Tic-Tac-Toe against Minimax AI.
 */
export default function QuizDuelPage() {
    const { courseId } = useParams();
    const [showExitConfirm, setShowExitConfirm] = useState(false);
    const [startError, setStartError] = useState(null);

    // Data queries & session hooks
    const { topics = [], isLoading: isLoadingTopics } = useTopics(courseId);
    const { questions = [], isLoading: isLoadingQuestions } = usePracticeQuestions(courseId);
    const session = useQuizDuelSession(courseId);

    const startMutation = useStartQuizDuel(courseId);
    const answerMutation = useSubmitQuizDuelAnswer(courseId);

    // Active topic title
    const activeTopicTitle = useMemo(() => {
        if (!session.topic) return null;
        if (typeof session.topic === 'string') {
            const found = topics.find((t) => t.id === session.topic);
            return found?.title || null;
        }
        return session.topic.title || null;
    }, [session.topic, topics]);

    // Handlers
    const handleStartGame = async (topicId) => {
        setStartError(null);
        const foundTopic = topics.find((t) => t.id === topicId);
        try {
            const result = await startMutation.mutateAsync(topicId);
            session.initGame(result, {
                id: topicId,
                title: foundTopic?.title || 'Selected Topic',
            });
        } catch (err) {
            const serverMsg = err?.response?.data?.error?.message;
            setStartError(
                serverMsg
                    ? `${serverMsg}. Please verify that the Python AI service is running and this topic has active 4-option MCQs generated in Practice.`
                    : 'Could not start duel: please verify that the Python AI service is running and this topic has active 4-option MCQs in Practice.'
            );
        }
    };

    const handleSubmitAnswer = async () => {
        if (
            session.selectedPosition === null ||
            !session.selectedOptionId ||
            !session.currentQuestion ||
            !session.gameId
        ) {
            return;
        }

        const payload = {
            game_id: session.gameId,
            question_id: session.currentQuestion.id,
            selected_option_id: session.selectedOptionId,
            position: session.selectedPosition,
        };

        try {
            const result = await answerMutation.mutateAsync(payload);
            session.handleMoveResult(result);
        } catch {
            // Error handling managed by hook toast
        }
    };

    const handleConfirmExit = () => {
        setShowExitConfirm(false);
        setStartError(null);
        session.resetGame();
    };

    const handlePlayAgain = () => {
        setStartError(null);
        session.resetGame();
    };

    // Initial loading state
    if ((isLoadingTopics || isLoadingQuestions) && session.status === GAME_STATUS.SETUP && topics.length === 0) {
        return <QuizDuelSkeleton />;
    }

    return (
        <div className="quiz-duel-page pb-5">
            {/* Header banner */}
            <QuizDuelHeader
                status={session.status}
                topicTitle={activeTopicTitle}
                onExitGame={() => setShowExitConfirm(true)}
                onNewGame={handlePlayAgain}
            />

            {/* Screen 1: Topic Selection & Setup */}
            {session.status === GAME_STATUS.SETUP && (
                <QuizDuelSetup
                    courseId={courseId}
                    topics={topics}
                    questions={questions}
                    isLoading={isLoadingTopics || isLoadingQuestions}
                    onStartGame={handleStartGame}
                    isStarting={startMutation.isPending}
                    startError={startError}
                />
            )}

            {/* Screen 2: Active Duel in Progress */}
            {session.status === GAME_STATUS.IN_PROGRESS && (
                <div className="quiz-duel-in-progress animate-fadeIn">
                    {/* Scoreboard banner */}
                    <QuizDuelScoreboard
                        board={session.board}
                        turnCount={session.turnCount}
                        winner={session.winner}
                        topicTitle={activeTopicTitle}
                    />

                    {/* Dual columns: 3x3 Board + Question Panel */}
                    <div className="row g-4 align-items-stretch">
                        <div className="col-12 col-lg-5">
                            <QuizDuelBoard
                                board={session.board}
                                selectedPosition={session.selectedPosition}
                                onSelectPosition={session.selectPosition}
                                winner={session.winner}
                                isSubmitting={answerMutation.isPending}
                            />
                        </div>

                        <div className="col-12 col-lg-7">
                            <QuizDuelQuestionPanel
                                question={session.currentQuestion}
                                selectedPosition={session.selectedPosition}
                                selectedOptionId={session.selectedOptionId}
                                onSelectOption={session.selectOption}
                                onSubmitAnswer={handleSubmitAnswer}
                                isSubmitting={answerMutation.isPending}
                                lastFeedback={session.lastMoveFeedback}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Screen 3: Game Completed & Results */}
            {session.status === GAME_STATUS.COMPLETED && (
                <div className="quiz-duel-completed animate-fadeIn">
                    <QuizDuelResults
                        courseId={courseId}
                        winner={session.winner}
                        board={session.board}
                        turnCount={session.turnCount}
                        correctCount={session.correctCount}
                        topicTitle={activeTopicTitle}
                        onPlayAgain={handlePlayAgain}
                    />

                    {/* Final Board & Scoreboard review */}
                    <div className="mt-4 pt-2">
                        <div className="text-center mb-3">
                            <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-3 py-1 font-monospace text-uppercase">
                                Final Board State
                            </span>
                        </div>
                        <div className="row justify-content-center">
                            <div className="col-12 col-md-8 col-lg-5">
                                <QuizDuelBoard
                                    board={session.board}
                                    winner={session.winner}
                                    selectedPosition={null}
                                    onSelectPosition={null}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Exit Confirmation Dialog */}
            <ConfirmDialog
                show={showExitConfirm}
                onHide={() => setShowExitConfirm(false)}
                onConfirm={handleConfirmExit}
                title="Abandon Quiz Duel?"
                message="Are you sure you want to exit? Your current game board and score will be reset."
                confirmText="Exit Duel"
                confirmVariant="danger"
            />
        </div>
    );
}
