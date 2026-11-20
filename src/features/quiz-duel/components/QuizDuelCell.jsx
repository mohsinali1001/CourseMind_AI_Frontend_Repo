import { PLAYER_SYMBOL } from '../constants';

/**
 * QuizDuelCell - Individual cell on the 3x3 Tic-Tac-Toe board.
 *
 * Props:
 *  position       number (0-8)
 *  value          string ('', 'X', 'O')
 *  isSelected     boolean (currently chosen as target square)
 *  isWinningCell  boolean
 *  disabled       boolean
 *  onClick        () => void
 */
export default function QuizDuelCell({
    position,
    value,
    isSelected = false,
    isWinningCell = false,
    disabled = false,
    onClick,
}) {
    const isOccupied = value !== PLAYER_SYMBOL.EMPTY;
    const isStudent = value === PLAYER_SYMBOL.STUDENT;
    const isAi = value === PLAYER_SYMBOL.AI;

    const row = Math.floor(position / 3) + 1;
    const col = (position % 3) + 1;
    const ariaLabel = isOccupied
        ? `Row ${row}, Column ${col}, occupied by ${isStudent ? 'You (X)' : 'AI (O)'}`
        : `Row ${row}, Column ${col}, empty square`;

    return (
        <button
            type="button"
            className={`quiz-duel-cell d-flex flex-column align-items-center justify-content-center p-0 position-relative transition-all ${
                isOccupied ? 'quiz-duel-cell--occupied' : 'quiz-duel-cell--empty'
            } ${isStudent ? 'quiz-duel-cell--student' : ''} ${
                isAi ? 'quiz-duel-cell--ai' : ''
            } ${isSelected ? 'quiz-duel-cell--selected' : ''} ${
                isWinningCell ? 'quiz-duel-cell--winning' : ''
            }`}
            onClick={onClick}
            disabled={disabled || isOccupied}
            aria-label={ariaLabel}
            aria-pressed={isSelected}
            title={
                isOccupied
                    ? `Occupied by ${isStudent ? 'Student (X)' : 'AI (O)'}`
                    : `Select square ${position + 1}`
            }
        >
            {/* Cell Coordinate indicator */}
            <span className="quiz-duel-cell-index position-absolute top-0 start-0 m-1.5 text-2xs text-muted font-monospace opacity-60">
                #{position + 1}
            </span>

            {/* Symbol */}
            {isStudent && (
                <span className="quiz-duel-symbol quiz-duel-symbol--x fw-black animate-scaleIn">
                    X
                </span>
            )}

            {isAi && (
                <span className="quiz-duel-symbol quiz-duel-symbol--o fw-black animate-scaleIn">
                    O
                </span>
            )}

            {/* Target indicator when chosen by student */}
            {!isOccupied && isSelected && (
                <span className="badge badge-soft-primary rounded-pill text-2xs fw-bold px-2 py-0.5 animate-fadeIn">
                    <i className="bi bi-geo-alt-fill me-1" aria-hidden="true" />
                    Target
                </span>
            )}
        </button>
    );
}
