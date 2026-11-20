import Button from '@/components/ui/Button';
import { GAME_STATUS } from '../constants';

/**
 * QuizDuelHeader - Navigation and header strip for Quiz Duel (Stage 9).
 */
export default function QuizDuelHeader({
    status,
    topicTitle,
    onExitGame,
    onNewGame,
}) {
    const isPlaying = status === GAME_STATUS.IN_PROGRESS;

    return (
        <div className="card border-0 rounded-4 p-4 p-md-4.5 bg-white shadow-2xs mb-4 quiz-duel-header position-relative overflow-hidden">
            {/* Top decorative gradient hairline */}
            <div
                className="position-absolute top-0 start-0 end-0"
                style={{
                    height: 3,
                    background: 'var(--cm-gradient, linear-gradient(135deg, #6366f1 0%, #a855f7 100%))',
                }}
            />

            <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
                <div className="d-flex align-items-start gap-3 min-w-0">
                    <div
                        className="rounded-3 d-flex align-items-center justify-content-center text-primary flex-shrink-0"
                        style={{
                            width: 48,
                            height: 48,
                            background: 'rgba(99, 102, 241, 0.1)',
                        }}
                        aria-hidden="true"
                    >
                        <i className="bi bi-grid-3x3-gap fs-4" />
                    </div>

                    <div className="min-w-0">
                        <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                            <h1 className="h5 fw-bold text-dark mb-0 letter-spacing-tight">
                                Quiz Duel — Tic-Tac-Toe
                            </h1>
                            <span className="badge badge-soft-primary rounded-pill text-2xs fw-semibold px-2.5 py-1 d-inline-flex align-items-center gap-1">
                                <i className="bi bi-cpu" aria-hidden="true" />
                                Minimax AI
                            </span>
                            {topicTitle && (
                                <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1 text-truncate" style={{ maxWidth: 260 }}>
                                    <i className="bi bi-journal-bookmark me-1" aria-hidden="true" />
                                    {topicTitle}
                                </span>
                            )}
                        </div>
                        <p className="text-secondary text-xs mb-0" style={{ maxWidth: '44rem', lineHeight: 1.5 }}>
                            Challenge the AI in a 3×3 game. Select an open square and answer academic MCQs
                            correctly to claim your cells before the Minimax algorithm blocks or defeats you.
                        </p>
                    </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-shrink-0 ms-lg-auto">
                    {isPlaying ? (
                        <Button
                            variant="white"
                            size="sm"
                            className="text-xs px-3 py-1.5 border border-light-subtle shadow-2xs text-secondary hover-text-danger d-inline-flex align-items-center gap-1.5"
                            onClick={onExitGame}
                            title="Exit active duel"
                        >
                            <i className="bi bi-box-arrow-left" aria-hidden="true" />
                            <span>Exit Duel</span>
                        </Button>
                    ) : status === GAME_STATUS.COMPLETED ? (
                        <Button
                            variant="gradient"
                            size="sm"
                            className="text-xs px-3.5 py-2 shadow-sm d-inline-flex align-items-center gap-1.5"
                            onClick={onNewGame}
                            title="Start another game"
                        >
                            <i className="bi bi-arrow-repeat" aria-hidden="true" />
                            <span>Play Again</span>
                        </Button>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
