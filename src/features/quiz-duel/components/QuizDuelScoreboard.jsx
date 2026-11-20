import { useMemo } from 'react';
import { PLAYER_SYMBOL, GAME_WINNER } from '../constants';

/**
 * QuizDuelScoreboard - Head-to-head match scoreboard.
 *
 * Props:
 *  board       string[] (9 elements)
 *  turnCount   number
 *  winner      string | null
 *  topicTitle  string | null
 */
export default function QuizDuelScoreboard({
    board = Array(9).fill(''),
    turnCount = 0,
    winner = null,
    topicTitle = null,
}) {
    const studentCells = useMemo(
        () => board.filter((cell) => cell === PLAYER_SYMBOL.STUDENT).length,
        [board]
    );

    const aiCells = useMemo(
        () => board.filter((cell) => cell === PLAYER_SYMBOL.AI).length,
        [board]
    );

    const isStudentWinner = winner === GAME_WINNER.STUDENT;
    const isAiWinner = winner === GAME_WINNER.AI;
    const isDraw = winner === GAME_WINNER.DRAW;

    return (
        <div className="card border border-light-subtle rounded-4 p-3.5 p-md-4 bg-white shadow-2xs mb-4 quiz-duel-scoreboard">
            <div className="row align-items-center g-3">
                {/* Student side */}
                <div className="col-5">
                    <div className="d-flex align-items-center gap-2.5">
                        <div
                            className={`quiz-duel-player-avatar d-flex align-items-center justify-content-center rounded-3 fw-black text-white flex-shrink-0 ${
                                isStudentWinner ? 'ring-2 ring-success animate-pulse' : ''
                            }`}
                            style={{
                                width: 44,
                                height: 44,
                                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                fontSize: '1.25rem',
                            }}
                            aria-hidden="true"
                        >
                            X
                        </div>
                        <div className="min-w-0">
                            <div className="d-flex align-items-center gap-1.5 flex-wrap">
                                <span className="fw-bold text-dark text-sm text-truncate">
                                    You (Student)
                                </span>
                                {isStudentWinner && (
                                    <span className="badge bg-success-subtle text-success text-2xs px-2 py-0.5 rounded-pill">
                                        Winner
                                    </span>
                                )}
                            </div>
                            <div className="text-secondary text-2xs mt-0.5">
                                <span className="fw-semibold text-primary">{studentCells}</span> / 9 squares claimed
                            </div>
                        </div>
                    </div>
                </div>

                {/* Match Status / Turn info */}
                <div className="col-2 text-center">
                    <div className="d-inline-flex flex-column align-items-center">
                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1 fw-bold font-monospace">
                            {winner ? (
                                isDraw ? 'DRAW' : isStudentWinner ? 'YOU WON' : 'AI WON'
                            ) : (
                                `TURN ${turnCount + 1}`
                            )}
                        </span>
                        <span className="text-muted text-3xs text-uppercase letter-spacing-wider mt-1 fw-medium">
                            VS
                        </span>
                    </div>
                </div>

                {/* AI side */}
                <div className="col-5 text-end">
                    <div className="d-flex align-items-center justify-content-end gap-2.5">
                        <div className="min-w-0 order-1 order-sm-0">
                            <div className="d-flex align-items-center justify-content-end gap-1.5 flex-wrap">
                                {isAiWinner && (
                                    <span className="badge bg-danger-subtle text-danger text-2xs px-2 py-0.5 rounded-pill">
                                        Winner
                                    </span>
                                )}
                                <span className="fw-bold text-dark text-sm text-truncate">
                                    Minimax AI
                                </span>
                            </div>
                            <div className="text-secondary text-2xs mt-0.5">
                                <span className="fw-semibold text-purple" style={{ color: '#8b5cf6' }}>{aiCells}</span> / 9 squares claimed
                            </div>
                        </div>
                        <div
                            className={`quiz-duel-player-avatar d-flex align-items-center justify-content-center rounded-3 fw-black text-white flex-shrink-0 ${
                                isAiWinner ? 'ring-2 ring-danger animate-pulse' : ''
                            }`}
                            style={{
                                width: 44,
                                height: 44,
                                background: 'linear-gradient(135deg, #a855f7 0%, #7e22ce 100%)',
                                fontSize: '1.25rem',
                            }}
                            aria-hidden="true"
                        >
                            O
                        </div>
                    </div>
                </div>
            </div>

            {/* Algorithm info badge */}
            <div className="pt-2.5 mt-3 border-top border-light-subtle d-flex align-items-center justify-content-between text-2xs text-secondary flex-wrap gap-2">
                <span className="d-inline-flex align-items-center gap-1.5">
                    <i className="bi bi-shield-check text-success" />
                    <span>Live AI calculation: <strong>Alpha-Beta Pruning</strong></span>
                </span>
                {topicTitle && (
                    <span className="text-truncate text-muted" style={{ maxWidth: 280 }}>
                        <i className="bi bi-tag me-1" />
                        {topicTitle}
                    </span>
                )}
            </div>
        </div>
    );
}
