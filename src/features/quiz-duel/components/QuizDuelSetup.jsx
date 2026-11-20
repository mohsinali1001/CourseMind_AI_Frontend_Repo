import { useState, useMemo } from 'react';
import { Link } from 'react-router';
import Button from '@/components/ui/Button';
import TopicSelect from '@/components/shared/TopicSelect';
import { COURSE_TAB, coursePath } from '@/constants/routes';

/**
 * QuizDuelSetup - Topic selection, question availability checks, and match briefing.
 *
 * Props:
 *  courseId      string
 *  topics        Array<object>
 *  questions     Array<object> (from usePracticeQuestions)
 *  isLoading     boolean
 *  onStartGame   (topicId) => void
 *  isStarting    boolean
 *  startError    string | null
 */
export default function QuizDuelSetup({
    courseId,
    topics = [],
    questions = [],
    isLoading = false,
    onStartGame,
    isStarting = false,
    startError = null,
}) {
    const [userSelectedTopicId, setUserSelectedTopicId] = useState('');

    const hasTopics = topics.length > 0;

    // Count valid 4-option MCQs available per topic
    const topicQuestionCounts = useMemo(() => {
        const counts = new Map();
        for (const q of questions) {
            if (q.topic_id && Array.isArray(q.options) && q.options.length === 4) {
                counts.set(q.topic_id, (counts.get(q.topic_id) || 0) + 1);
            }
        }
        return counts;
    }, [questions]);

    const totalMCQsAvailable = useMemo(() => {
        let total = 0;
        for (const count of topicQuestionCounts.values()) {
            total += count;
        }
        return total;
    }, [topicQuestionCounts]);

    // Derive active topic id: prefer user selection, then first topic with ready questions, then first topic
    const activeTopicId = useMemo(() => {
        if (userSelectedTopicId) return userSelectedTopicId;
        if (topics.length === 0) return '';
        const topicWithQuestions = topics.find((t) => (topicQuestionCounts.get(t.id) || 0) > 0);
        return topicWithQuestions ? topicWithQuestions.id : (topics[0]?.id || '');
    }, [userSelectedTopicId, topics, topicQuestionCounts]);

    // Decorate topic titles with question availability count
    const decoratedTopics = useMemo(() => {
        return topics.map((t) => {
            const count = topicQuestionCounts.get(t.id) || 0;
            return {
                ...t,
                title: count > 0 ? `${t.title} (${count} MCQs ready)` : `${t.title} (0 MCQs)`,
            };
        });
    }, [topics, topicQuestionCounts]);

    const selectedTopic = useMemo(
        () => topics.find((t) => t.id === activeTopicId),
        [topics, activeTopicId]
    );

    const currentTopicQuestionCount = activeTopicId
        ? topicQuestionCounts.get(activeTopicId) || 0
        : 0;

    const hasQuestionsForSelectedTopic = currentTopicQuestionCount > 0;

    const handleStart = () => {
        if (!activeTopicId || !hasQuestionsForSelectedTopic) return;
        onStartGame(activeTopicId);
    };

    return (
        <div className="quiz-duel-setup">
            <div className="row g-4 justify-content-center">
                {/* Left: Setup & Configuration */}
                <div className="col-12 col-lg-7">
                    <div className="card border border-light-subtle rounded-4 p-4 p-md-4.5 bg-white shadow-2xs h-100">
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-3 flex-wrap">
                            <div className="d-flex align-items-center gap-2">
                                <span className="badge badge-soft-primary rounded-pill text-2xs fw-semibold px-2.5 py-1">
                                    Configuration
                                </span>
                                <span className="text-muted text-xs">• Select Topic to Begin</span>
                            </div>
                            <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1">
                                {totalMCQsAvailable} total MCQs in bank
                            </span>
                        </div>

                        <h2 className="h5 fw-bold text-dark mb-2">
                            Start a New Quiz Duel
                        </h2>
                        <p className="text-secondary text-xs mb-4" style={{ lineHeight: 1.6 }}>
                            Test your course mastery by competing against the AI in a 3×3 Tic-Tac-Toe arena.
                            Every turn presents an academic question from your chosen syllabus topic.
                        </p>

                        {/* Error Callout if previous attempt failed */}
                        {startError && (
                            <div className="alert bg-danger-subtle text-danger-emphasis border border-danger-subtle rounded-3 p-3 mb-3.5 text-xs">
                                <div className="d-flex align-items-start gap-2">
                                    <i className="bi bi-exclamation-octagon-fill fs-6 text-danger flex-shrink-0 mt-0.5" />
                                    <div className="text-2xs" style={{ lineHeight: 1.5 }}>
                                        {startError}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Topic Selector Form */}
                        <div className="mb-3">
                            <TopicSelect
                                id="quiz-duel-topic-select"
                                label="Choose Syllabus Topic"
                                topics={decoratedTopics}
                                value={activeTopicId}
                                onChange={setUserSelectedTopicId}
                                isLoading={isLoading}
                                placeholder="Choose a syllabus topic..."
                                allowEmpty={false}
                                className="mb-2"
                            />
                            <div className="text-2xs text-muted">
                                Select a topic marked with ready MCQs to play immediately.
                            </div>
                        </div>

                        {/* Status for selected topic */}
                        {activeTopicId && (
                            hasQuestionsForSelectedTopic ? (
                                <div className="alert bg-success-subtle text-success-emphasis border border-success-subtle rounded-3 p-3 mb-4 text-xs animate-fadeIn">
                                    <div className="d-flex align-items-center gap-2.5">
                                        <i className="bi bi-check-circle-fill text-success fs-5 flex-shrink-0" />
                                        <div className="text-2xs">
                                            <strong>Ready to Play:</strong> Found{' '}
                                            <strong>{currentTopicQuestionCount} active 4-option MCQs</strong> for{' '}
                                            <em>"{selectedTopic?.title}"</em>.
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="alert bg-warning-subtle text-warning-emphasis border border-warning-subtle rounded-3 p-3 mb-4 text-xs animate-fadeIn">
                                    <div className="d-flex align-items-start gap-2.5">
                                        <i className="bi bi-exclamation-triangle-fill text-warning fs-5 flex-shrink-0 mt-0.5" />
                                        <div className="min-w-0 flex-grow-1">
                                            <strong className="d-block mb-1 text-dark">
                                                No MCQs Available for "{selectedTopic?.title}"
                                            </strong>
                                            <p className="text-2xs mb-2 text-secondary" style={{ lineHeight: 1.5 }}>
                                                Quiz Duel requires active 4-option questions from your question bank. There are currently 0 MCQs generated for this topic.
                                            </p>
                                            <Link
                                                to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${activeTopicId}`}
                                                className="btn btn-sm btn-primary text-xs py-1.5 px-3 fw-semibold shadow-xs d-inline-flex align-items-center gap-1.5 text-decoration-none"
                                            >
                                                <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                                                <span>Generate MCQs in Practice</span>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )
                        )}

                        {/* Start Button */}
                        <div className="pt-2">
                            <Button
                                variant="gradient"
                                size="lg"
                                className="w-100 py-2.5 fw-semibold text-sm shadow-sm d-inline-flex align-items-center justify-content-center gap-2"
                                disabled={!activeTopicId || !hasQuestionsForSelectedTopic || isStarting || !hasTopics}
                                isLoading={isStarting}
                                onClick={handleStart}
                            >
                                <i className="bi bi-play-circle-fill" aria-hidden="true" />
                                <span>{isStarting ? 'Starting Duel...' : 'Start Quiz Duel'}</span>
                            </Button>

                            {!hasQuestionsForSelectedTopic && activeTopicId && (
                                <div className="text-center text-2xs text-muted mt-2">
                                    Select a topic with ready MCQs, or generate questions in Practice to start.
                                </div>
                            )}

                            {!hasTopics && !isLoading && (
                                <div className="text-center text-2xs text-danger mt-2">
                                    No syllabus topics found. Please add topics to your syllabus first.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: How to Play Rules */}
                <div className="col-12 col-lg-5">
                    <div className="card border border-light-subtle rounded-4 p-4 p-md-4.5 bg-white shadow-2xs h-100">
                        <div className="d-flex align-items-center gap-2 mb-3">
                            <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs fw-semibold px-2.5 py-1">
                                Rules of Play
                            </span>
                        </div>

                        <h3 className="h6 fw-bold text-dark mb-3">
                            How Tic-Tac-Toe Quiz Duel Works
                        </h3>

                        <div className="d-flex flex-column gap-3 mb-4">
                            <div className="d-flex align-items-start gap-3">
                                <div
                                    className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center text-xs fw-bold flex-shrink-0"
                                    style={{ width: 28, height: 28 }}
                                >
                                    1
                                </div>
                                <div className="min-w-0">
                                    <div className="fw-semibold text-xs text-dark">Select an Open Square</div>
                                    <p className="text-secondary text-2xs mb-0">
                                        Click any unoccupied square on the 3×3 grid to set your move target.
                                    </p>
                                </div>
                            </div>

                            <div className="d-flex align-items-start gap-3">
                                <div
                                    className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center text-xs fw-bold flex-shrink-0"
                                    style={{ width: 28, height: 28 }}
                                >
                                    2
                                </div>
                                <div className="min-w-0">
                                    <div className="fw-semibold text-xs text-dark">Answer the Academic MCQ</div>
                                    <p className="text-secondary text-2xs mb-0">
                                        Select the correct answer. A correct answer claims the square with <strong>"X"</strong>. If incorrect, the square stays open!
                                    </p>
                                </div>
                            </div>

                            <div className="d-flex align-items-start gap-3">
                                <div
                                    className="rounded-circle bg-purple-subtle text-purple d-flex align-items-center justify-content-center text-xs fw-bold flex-shrink-0"
                                    style={{ width: 28, height: 28, background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7' }}
                                >
                                    3
                                </div>
                                <div className="min-w-0">
                                    <div className="fw-semibold text-xs text-dark">AI Opponent Turn</div>
                                    <p className="text-secondary text-2xs mb-0">
                                        The AI computes its optimal move using <strong>Minimax with Alpha-Beta Pruning</strong> and claims a square with <strong>"O"</strong>.
                                    </p>
                                </div>
                            </div>

                            <div className="d-flex align-items-start gap-3">
                                <div
                                    className="rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center text-xs fw-bold flex-shrink-0"
                                    style={{ width: 28, height: 28 }}
                                >
                                    4
                                </div>
                                <div className="min-w-0">
                                    <div className="fw-semibold text-xs text-dark">Win Condition</div>
                                    <p className="text-secondary text-2xs mb-0">
                                        Align three <strong>"X"</strong> symbols horizontally, vertically, or diagonally to win!
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Minimax info footer */}
                        <div className="p-3 rounded-3 bg-light border border-light-subtle mt-auto">
                            <div className="d-flex align-items-center gap-2 text-2xs text-secondary">
                                <i className="bi bi-cpu fs-6 text-primary" />
                                <span>Powered by server-side Minimax search tree algorithm.</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
