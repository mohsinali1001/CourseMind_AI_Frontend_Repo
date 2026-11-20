import QuizDuelCell from './QuizDuelCell';
import { WINNING_LINES } from '../constants';

/**
 * QuizDuelBoard - 3x3 Tic-Tac-Toe Game Board.
 *
 * Props:
 *  board             string[] (length 9)
 *  selectedPosition  number | null
 *  onSelectPosition  (position) => void
 *  winner            string | null ('student', 'ai', 'draw')
 *  isSubmitting      boolean
 */
export default function QuizDuelBoard({
    board = Array(9).fill(''),
    selectedPosition = null,
    onSelectPosition,
    winner = null,
    isSubmitting = false,
}) {
    // Detect winning line if game is over
    let winningLine = [];
    if (winner && winner !== 'draw') {
        for (const [a, b, c] of WINNING_LINES) {
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                winningLine = [a, b, c];
                break;
            }
        }
    }

    return (
        <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs quiz-duel-board-card h-100 d-flex flex-column justify-content-between">
            {/* Header info */}
            <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom border-light-subtle">
                <span className="text-dark fw-bold text-xs text-uppercase letter-spacing-wide">
                    Tic-Tac-Toe Arena
                </span>
                <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1">
                    3 × 3 Grid
                </span>
            </div>

            {/* 3x3 Grid */}
            <div className="quiz-duel-grid-wrapper my-auto py-2">
                <div className="quiz-duel-grid">
                    {board.map((cellValue, index) => {
                        const isSelected = selectedPosition === index;
                        const isWinning = winningLine.includes(index);

                        return (
                            <QuizDuelCell
                                key={index}
                                position={index}
                                value={cellValue}
                                isSelected={isSelected}
                                isWinningCell={isWinning}
                                disabled={isSubmitting || Boolean(winner)}
                                onClick={() => onSelectPosition?.(index)}
                            />
                        );
                    })}
                </div>
            </div>

            {/* Legend / Instructions */}
            <div className="pt-3 border-top border-light-subtle mt-3">
                <div className="d-flex align-items-center justify-content-around text-xs flex-wrap gap-2">
                    <div className="d-flex align-items-center gap-1.5">
                        <span className="quiz-duel-legend-marker text-primary fw-bold">X</span>
                        <span className="text-secondary text-2xs">You (Student)</span>
                    </div>

                    <div className="d-flex align-items-center gap-1.5">
                        <span className="quiz-duel-legend-marker text-purple fw-bold" style={{ color: '#8b5cf6' }}>O</span>
                        <span className="text-secondary text-2xs">Minimax AI</span>
                    </div>

                    <div className="d-flex align-items-center gap-1.5">
                        <i className="bi bi-cursor text-muted text-2xs" />
                        <span className="text-muted text-2xs">Click an open square</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
