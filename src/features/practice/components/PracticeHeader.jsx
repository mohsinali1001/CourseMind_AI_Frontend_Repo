import Button from '@/components/ui/Button';
import AiQuotaBadge from '@/components/shared/AiQuotaBadge';

/**
 * PracticeHeader - Unified editorial header for Generated Practice Question Bank.
 */
export default function PracticeHeader({
    isInSession = false,
    onOpenGenerate,
    onExitSession,
    bankCount = 0,
    isQuotaExhausted = false,
}) {
    return (
        <div className="practice-section-header">
            <div style={{ maxWidth: 680 }}>
                <div className="practice-eyebrow-badge">
                    <span
                        className="rounded-circle bg-primary"
                        style={{ width: 6, height: 6 }}
                    />
                    <span>{isInSession ? 'Active Assessment' : 'AI Question Bank'}</span>
                </div>

                <div className="d-flex align-items-center gap-2.5 flex-wrap">
                    <h1 className="practice-section-title">
                        {isInSession ? 'Practice Session' : 'Practice Question Bank'}
                    </h1>
                    {!isInSession && bankCount > 0 && (
                        <span className="badge bg-white text-secondary border border-light-subtle rounded-pill text-2xs fw-semibold px-2.5 py-1">
                            {bankCount} {bankCount === 1 ? 'question' : 'questions'}
                        </span>
                    )}
                </div>

                <p className="practice-section-subtitle">
                    {isInSession
                        ? 'Answer each question and review instant explanations or self-assessment rubrics.'
                        : 'Generate MCQ, True/False, Short Answer, and Long Answer questions from your course materials and test your mastery.'}
                </p>
            </div>

            <div className="d-flex align-items-center gap-2.5 flex-shrink-0 flex-wrap">
                {!isInSession && <AiQuotaBadge />}
                {isInSession ? (
                    <Button
                        variant="white"
                        size="sm"
                        className="text-xs px-3 py-2 border border-light-subtle shadow-2xs text-secondary hover-text-danger d-inline-flex align-items-center gap-1.5"
                        onClick={onExitSession}
                        title="Exit active practice session"
                    >
                        <i className="bi bi-box-arrow-left" aria-hidden="true" />
                        <span>Exit Session</span>
                    </Button>
                ) : (
                    <span
                        className="d-inline-block"
                        title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                    >
                        <Button
                            variant="gradient"
                            size="sm"
                            className="text-xs fw-semibold px-3.5 py-2 shadow-sm d-inline-flex align-items-center gap-1.5 rounded-3"
                            onClick={onOpenGenerate}
                            disabled={isQuotaExhausted}
                            title={
                                isQuotaExhausted
                                    ? 'Daily AI request limit reached'
                                    : 'Generate new practice questions with AI'
                            }
                        >
                            <i className="bi bi-stars" aria-hidden="true" />
                            <span>Generate Questions</span>
                        </Button>
                    </span>
                )}
            </div>
        </div>
    );
}
