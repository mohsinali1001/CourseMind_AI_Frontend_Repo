import Button from '@/components/ui/Button';

/**
 * PracticeHeader - Navigation and action strip for the Practice workspace.
 * Consistent with TopicInsightsHeader and PastPaperHeader design language.
 */
export default function PracticeHeader({
    isInSession = false,
    onOpenGenerate,
    onExitSession,
    bankCount = 0,
}) {
    return (
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 mb-4 practice-header">
            <div>
                <div className="d-flex align-items-center gap-2.5 mb-1.5 flex-wrap">
                    <h1 className="h4 fw-bold text-dark mb-0 letter-spacing-tight">
                        {isInSession ? 'Practice Session' : 'MCQ Practice & Question Bank'}
                    </h1>
                    <span className="badge badge-soft-primary text-2xs rounded-pill px-2.5 py-1 fw-semibold d-inline-flex align-items-center gap-1.5 shadow-2xs">
                        <i className="bi bi-lightning-charge-fill text-primary" aria-hidden="true" />
                        {isInSession ? 'Active Session' : 'AI Assessment'}
                    </span>
                    {!isInSession && bankCount > 0 && (
                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs fw-medium px-2.5 py-1">
                            {bankCount} {bankCount === 1 ? 'question' : 'questions'} in bank
                        </span>
                    )}
                </div>
                <p className="text-secondary text-xs mb-0" style={{ maxWidth: '44rem', lineHeight: 1.5 }}>
                    {isInSession
                        ? 'Answer each multiple-choice question and receive instant verified academic explanations.'
                        : 'Generate exam-style MCQs from course materials, select questions from your bank, and test your mastery.'}
                </p>
            </div>

            <div className="d-flex align-items-center gap-2.5 flex-shrink-0">
                {isInSession ? (
                    <Button
                        variant="white"
                        size="sm"
                        className="text-xs px-3 py-1.5 border border-light-subtle shadow-2xs text-secondary hover-text-danger d-inline-flex align-items-center gap-1.5"
                        onClick={onExitSession}
                        title="Exit active practice session"
                    >
                        <i className="bi bi-box-arrow-left" aria-hidden="true" />
                        <span>Exit Session</span>
                    </Button>
                ) : (
                    <Button
                        variant="gradient"
                        size="sm"
                        className="text-xs px-3.5 py-2 shadow-sm d-inline-flex align-items-center gap-1.5"
                        onClick={onOpenGenerate}
                        title="Generate new practice questions with AI"
                    >
                        <i className="bi bi-sparkles" aria-hidden="true" />
                        <span>Generate MCQs</span>
                    </Button>
                )}
            </div>
        </div>
    );
}
