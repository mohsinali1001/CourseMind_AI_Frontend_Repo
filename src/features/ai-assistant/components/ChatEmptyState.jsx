import { useNavigate } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import Button from '@/components/ui/Button';

const PROMPT_SUGGESTIONS = [
    {
        id: 'core-concepts',
        icon: 'bi-lightbulb-fill',
        iconColor: '#f59e0b',
        title: 'Core Concepts & Definitions',
        desc: 'Explain the core definitions and concepts from the uploaded lecture slides.',
    },
    {
        id: 'exam-topics',
        icon: 'bi-bar-chart-fill',
        iconColor: '#0058be',
        title: 'Frequent Exam Focus',
        desc: 'Which topics appear most frequently in past exams and require revision?',
    },
    {
        id: 'compare',
        icon: 'bi-arrow-left-right',
        iconColor: '#8b5cf6',
        title: 'Compare & Contrast',
        desc: 'Summarize the key differences and trade-offs between approaches in the syllabus.',
    },
    {
        id: 'formulas',
        icon: 'bi-calculator-fill',
        iconColor: '#10b981',
        title: 'Formulas & Algorithms',
        desc: 'Help me understand the most challenging formulas, algorithms, or proofs.',
    },
];

/**
 * ChatEmptyState - Displays a centered, professional 2x2 study prompt board.
 */
export default function ChatEmptyState({
    courseId,
    hasReadyDocs = false,
    readyCount = 0,
    onSelectPrompt,
}) {
    const navigate = useNavigate();

    // ── Precondition Not Met: 0 Ready Documents ───────────────────────────────
    if (!hasReadyDocs) {
        return (
            <div className="chat-empty-inner text-center py-4">
                <div
                    className="badge-soft-warning rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow-2xs"
                    style={{ width: 60, height: 60 }}
                >
                    <i className="bi bi-file-earmark-arrow-up fs-3 text-warning" aria-hidden="true" />
                </div>
                <h3 className="fs-5 fw-bold text-dark mb-1.5">
                    Course Documents Needed
                </h3>
                <p className="text-secondary text-sm mb-4 mx-auto" style={{ maxWidth: 440, lineHeight: 1.55 }}>
                    CourseMind AI strictly grounds every answer in your uploaded syllabus, lecture notes, and past papers. To begin asking questions, upload and process at least one document.
                </p>
                <Button
                    variant="gradient"
                    size="sm"
                    className="px-4 py-2 shadow-sm d-inline-flex align-items-center gap-2 rounded-3"
                    onClick={() => navigate(coursePath(courseId, COURSE_TAB.DOCUMENTS))}
                >
                    <i className="bi bi-folder2-open" aria-hidden="true" />
                    <span>Go to Course Documents</span>
                </Button>
            </div>
        );
    }

    // ── Documents Ready: 2x2 Interactive Study Prompt Board ───────────────────
    return (
        <div className="chat-empty-inner text-center py-3">
            <div
                className="badge-soft-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-2.5 shadow-2xs"
                style={{ width: 56, height: 56 }}
            >
                <i className="bi bi-stars fs-4 text-primary" aria-hidden="true" />
            </div>

            <h3 className="fs-5 fw-bold text-dark mb-1">
                Your Course Study Assistant
            </h3>
            <p className="text-secondary text-sm mb-4 mx-auto" style={{ maxWidth: 480, lineHeight: 1.5 }}>
                Ask questions about your uploaded materials. Every answer includes verifiable source citations from your{' '}
                <strong className="text-dark fw-semibold">{readyCount} ready {readyCount === 1 ? 'document' : 'documents'}</strong>.
            </p>

            {/* 2x2 Prompt Card Grid */}
            <div className="text-start">
                <div className="d-flex align-items-center justify-content-between mb-2.5 px-1">
                    <span className="text-2xs fw-bold text-uppercase tracking-wider text-muted">
                        Suggested study prompts
                    </span>
                    <span className="text-2xs text-muted">
                        Click any prompt to begin
                    </span>
                </div>

                <div className="row g-2.5">
                    {PROMPT_SUGGESTIONS.map((item) => (
                        <div key={item.id} className="col-12 col-md-6">
                            <button
                                type="button"
                                className="prompt-card h-100"
                                onClick={() => onSelectPrompt?.(item.desc)}
                            >
                                <div className="d-flex align-items-center justify-content-between w-100">
                                    <div className="d-flex align-items-center gap-2">
                                        <i
                                            className={`bi ${item.icon} prompt-card-icon`}
                                            style={{ color: item.iconColor }}
                                            aria-hidden="true"
                                        />
                                        <span className="fw-semibold text-dark text-xs">
                                            {item.title}
                                        </span>
                                    </div>
                                    <i className="bi bi-arrow-right text-muted text-xs prompt-card-arrow" aria-hidden="true" />
                                </div>
                                <p className="text-secondary text-xs mb-0" style={{ lineHeight: 1.45 }}>
                                    {item.desc}
                                </p>
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
