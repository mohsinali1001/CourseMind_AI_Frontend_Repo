import Button from '@/components/ui/Button';

/**
 * Header with title, stage pill, and primary/secondary action buttons.
 */
export default function PastPaperHeader({ onAddQuestion, onUploadPastPaper }) {
    return (
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 bg-white p-4 rounded-4 shadow-sm border mb-4">
            <div>
                <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                    <h1 className="h4 fw-bold text-dark mb-0">Past Papers</h1>
                    <span className="badge badge-soft-primary px-2.5 py-1 rounded-pill text-xs fw-semibold">
                        Question Bank
                    </span>
                </div>
                <p className="text-secondary text-sm mb-0">
                    Organize previous examination questions, review their status, and connect them to your syllabus topics.
                </p>
            </div>
            <div className="d-flex align-items-center gap-2 flex-wrap flex-shrink-0">
                {onUploadPastPaper && (
                    <Button
                        variant="white"
                        size="sm"
                        className="px-3 py-2"
                        onClick={onUploadPastPaper}
                    >
                        <i className="bi bi-file-earmark-arrow-up text-primary me-1.5" aria-hidden="true" />
                        Upload Past Paper
                    </Button>
                )}
                <Button
                    variant="gradient"
                    size="sm"
                    className="px-3.5 py-2 shadow-sm"
                    onClick={onAddQuestion}
                >
                    <i className="bi bi-plus-lg me-1.5" aria-hidden="true" />
                    Add Question
                </Button>
            </div>
        </div>
    );
}
