import { useMemo } from 'react';
import { Link } from 'react-router';
import Button from '@/components/ui/Button';
import { GAME_WINNER, PLAYER_SYMBOL } from '../constants';
import { COURSE_TAB, coursePath } from '@/constants/routes';

/**
 * QuizDuelResults - Match conclusion screen showing outcome banner, match stats, and next actions.
 *
 * Props:
 *  courseId      string
 *  winner        string ('student', 'ai', 'draw')
 *  board         string[]
 *  turnCount     number
 *  correctCount  number
 *  topicTitle    string | null
 *  onPlayAgain   () => void
 */
export default function QuizDuelResults({
    courseId,
    winner,
    board = Array(9).fill(''),
    turnCount = 0,
    correctCount = 0,
    topicTitle = null,
    onPlayAgain,
}) {
    const studentSquares = useMemo(
        () => board.filter((c) => c === PLAYER_SYMBOL.STUDENT).length,
        [board]
    );
    const aiSquares = useMemo(
        () => board.filter((c) => c === PLAYER_SYMBOL.AI).length,
        [board]
    );

    const isStudentWinner = winner === GAME_WINNER.STUDENT;
    const isAiWinner = winner === GAME_WINNER.AI;

    const accuracy = turnCount > 0 ? Math.round((correctCount / turnCount) * 100) : 0;

    return (
        <div className="card border border-light-subtle rounded-4 p-4 p-md-5 bg-white shadow-2xs text-center quiz-duel-results">
            {/* Outcome Icon & Header */}
            <div className="mb-4">
                <div
                    className={`d-inline-flex align-items-center justify-content-center rounded-circle mb-3 ${
                        isStudentWinner
                            ? 'bg-success-subtle text-success'
                            : isAiWinner
                            ? 'bg-danger-subtle text-danger'
                            : 'bg-primary-subtle text-primary'
                    }`}
                    style={{ width: 72, height: 72, fontSize: '2rem' }}
                    aria-hidden="true"
                >
                    {isStudentWinner ? (
                        <i className="bi bi-trophy-fill" />
                    ) : isAiWinner ? (
                        <i className="bi bi-cpu-fill" />
                    ) : (
                        <i className="bi bi-handshake-fill" />
                    )}
                </div>

                <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
                    <span
                        className={`badge rounded-pill text-2xs px-3 py-1 fw-bold text-uppercase ${
                            isStudentWinner
                                ? 'bg-success text-white'
                                : isAiWinner
                                ? 'bg-danger text-white'
                                : 'bg-primary text-white'
                        }`}
                    >
                        {isStudentWinner ? 'Victory' : isAiWinner ? 'Defeat' : 'Draw'}
                    </span>
                    {topicTitle && (
                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1 text-truncate" style={{ maxWidth: 260 }}>
                            {topicTitle}
                        </span>
                    )}
                </div>

                <h2 className="h4 fw-bold text-dark mb-2">
                    {isStudentWinner
                        ? 'Congratulations! You Outsmarted the AI!'
                        : isAiWinner
                        ? 'Minimax AI Claims the Duel'
                        : 'Stalemate — A Hard-Fought Draw!'}
                </h2>

                <p className="text-secondary text-xs mx-auto mb-0" style={{ maxWidth: '32rem', lineHeight: 1.6 }}>
                    {isStudentWinner
                        ? 'Outstanding! Your subject knowledge and tactical positioning connected 3 squares in a row against an optimal Minimax engine.'
                        : isAiWinner
                        ? 'The AI completed 3 in a row. Review the questions you missed in this topic to sharpen your accuracy before the next challenge.'
                        : 'All 9 squares have been claimed with neither player achieving 3 in a row. Great precision and defense against the AI.'}
                </p>
            </div>

            {/* Performance Stats Cards */}
            <div className="row g-3 justify-content-center mb-4">
                <div className="col-6 col-sm-3">
                    <div className="p-3 rounded-3 bg-light border border-light-subtle">
                        <div className="text-muted text-2xs text-uppercase letter-spacing-wide mb-1">
                            Accuracy
                        </div>
                        <div className="fs-5 fw-bold text-dark">
                            {accuracy}%
                        </div>
                        <div className="text-3xs text-secondary mt-0.5">
                            {correctCount} / {turnCount} correct
                        </div>
                    </div>
                </div>

                <div className="col-6 col-sm-3">
                    <div className="p-3 rounded-3 bg-light border border-light-subtle">
                        <div className="text-muted text-2xs text-uppercase letter-spacing-wide mb-1">
                            Turns
                        </div>
                        <div className="fs-5 fw-bold text-dark">
                            {turnCount}
                        </div>
                        <div className="text-3xs text-secondary mt-0.5">
                            total duel turns
                        </div>
                    </div>
                </div>

                <div className="col-6 col-sm-3">
                    <div className="p-3 rounded-3 bg-light border border-light-subtle">
                        <div className="text-muted text-2xs text-uppercase letter-spacing-wide mb-1">
                            Your Squares
                        </div>
                        <div className="fs-5 fw-bold text-primary">
                            {studentSquares}
                        </div>
                        <div className="text-3xs text-secondary mt-0.5">
                            marked with "X"
                        </div>
                    </div>
                </div>

                <div className="col-6 col-sm-3">
                    <div className="p-3 rounded-3 bg-light border border-light-subtle">
                        <div className="text-muted text-2xs text-uppercase letter-spacing-wide mb-1">
                            AI Squares
                        </div>
                        <div className="fs-5 fw-bold text-purple" style={{ color: '#8b5cf6' }}>
                            {aiSquares}
                        </div>
                        <div className="text-3xs text-secondary mt-0.5">
                            marked with "O"
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="d-flex flex-column flex-sm-row align-items-center justify-content-center gap-2.5 pt-2">
                <Button
                    variant="gradient"
                    size="sm"
                    className="px-4 py-2 text-xs fw-semibold shadow-sm d-inline-flex align-items-center gap-1.5"
                    onClick={onPlayAgain}
                >
                    <i className="bi bi-arrow-repeat" aria-hidden="true" />
                    <span>Play Another Duel</span>
                </Button>

                <Link
                    to={coursePath(courseId, COURSE_TAB.PRACTICE)}
                    className="btn btn-white btn-sm px-3.5 py-2 text-xs fw-semibold border border-light-subtle shadow-2xs text-secondary hover-text-primary d-inline-flex align-items-center gap-1.5 text-decoration-none"
                >
                    <i className="bi bi-lightning-charge" aria-hidden="true" />
                    <span>Practise Questions</span>
                </Link>

                <Link
                    to={coursePath(courseId, COURSE_TAB.INSIGHTS)}
                    className="btn btn-white btn-sm px-3.5 py-2 text-xs fw-semibold border border-light-subtle shadow-2xs text-secondary hover-text-primary d-inline-flex align-items-center gap-1.5 text-decoration-none"
                >
                    <i className="bi bi-graph-up-arrow" aria-hidden="true" />
                    <span>View Insights</span>
                </Link>
            </div>
        </div>
    );
}
