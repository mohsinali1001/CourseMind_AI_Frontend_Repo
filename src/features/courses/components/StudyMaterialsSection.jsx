import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

/**
 * StudyMaterialsSection - Academic materials organization for:
 * 1. Syllabus
 * 2. Lecture Material
 * 3. Past Paper
 *
 * Designed with an extensible contract ready for Phase 5 Document Management.
 */
export default function StudyMaterialsSection({
    onTriggerUpload,
}) {
    const categories = [
        {
            type: 'syllabus',
            title: 'Course Syllabus',
            description: 'Official academic curriculum, grading criteria, lecture timelines, and professor guidelines.',
            icon: 'bi-journal-check',
            iconVariant: 'primary',
            badge: 'Curriculum Base',
            badgeVariant: 'primary',
            supportedFormats: 'PDF, DOCX',
            actionLabel: 'Upload Syllabus',
            phase: 'Phase 5: Document Management',
            phaseDetails: [
                'Automatic PDF syllabus ingestion',
                'Topic tree extraction for course alignment',
                'Exam date & weightage recognition',
            ],
        },
        {
            type: 'lecture',
            title: 'Lecture Materials',
            description: 'Weekly presentation slide decks, class notes, professor handouts, and supplementary readings.',
            icon: 'bi-file-earmark-slides',
            iconVariant: 'violet',
            badge: 'Study Core',
            badgeVariant: 'violet',
            supportedFormats: 'PDF, PPTX, TXT',
            actionLabel: 'Upload Lecture Material',
            phase: 'Phase 5: Document Management',
            phaseDetails: [
                'Chunking and embedding for semantic retrieval',
                'Slide-by-slide AI document search',
                'Key concept summaries per lecture',
            ],
        },
        {
            type: 'past_paper',
            title: 'Past Examination Papers',
            description: 'Historical midterms, final exam question sheets, practice quizzes, and sample solution keys.',
            icon: 'bi-mortarboard',
            iconVariant: 'pink',
            badge: 'Exam Prep',
            badgeVariant: 'pink',
            supportedFormats: 'PDF, Scanned Exam',
            actionLabel: 'Upload Past Paper',
            phase: 'Phase 5 & 7: Past-Paper Analysis',
            phaseDetails: [
                'Question and sub-question parsing',
                'Year-over-year topic recurrence analysis',
                'Automated MCQ & structured question generation',
            ],
        },
    ];

    return (
        <div className="study-materials-section mb-4">
            <div className="d-flex flex-column flex-sm-row sm:align-items-center justify-content-between gap-3 mb-4">
                <div>
                    <h2 className="h5 fw-bold text-dark mb-1">Course Study Materials</h2>
                    <p className="text-secondary text-sm mb-0">
                        Organize curriculum documents, presentation slides, and past exam papers for AI processing.
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2">
                    <span className="badge badge-soft-neutral text-xs px-3 py-1.5 rounded-pill d-inline-flex align-items-center gap-1.5">
                        <i className="bi bi-cloud-arrow-up text-primary" aria-hidden="true" />
                        <span>Document Upload Pipeline: Phase 5</span>
                    </span>
                </div>
            </div>

            <div className="row g-4">
                {categories.map((cat) => (
                    <div key={cat.type} className="col-12 col-lg-4">
                        <div className="card h-100 border border-light-subtle shadow-sm rounded-4 bg-white p-4 d-flex flex-column justify-content-between card-interactive">
                            <div>
                                <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                                    <div className={`icon-tile icon-tile--${cat.iconVariant}`}>
                                        <i className={`bi ${cat.icon}`} aria-hidden="true" />
                                    </div>
                                    <Badge variant={cat.badgeVariant} soft className="text-xs fw-semibold">
                                        {cat.badge}
                                    </Badge>
                                </div>

                                <h3 className="h6 fw-bold text-dark mb-2">{cat.title}</h3>
                                <p className="text-secondary text-sm mb-3" style={{ minHeight: '3.6em' }}>
                                    {cat.description}
                                </p>

                                <div className="p-2.5 rounded-3 bg-light border mb-4">
                                    <div className="d-flex align-items-center justify-content-between text-xs mb-1">
                                        <span className="text-muted fw-semibold">Current Files:</span>
                                        <span className="badge badge-soft-neutral text-xs font-monospace">0 files</span>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-between text-xs">
                                        <span className="text-muted">Supported:</span>
                                        <span className="text-secondary font-monospace">{cat.supportedFormats}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-3 border-top mt-auto">
                                <Button
                                    variant="white"
                                    size="sm"
                                    onClick={() => onTriggerUpload(cat)}
                                    leftIcon={<i className="bi bi-upload" aria-hidden="true" />}
                                    className="w-100 py-2 rounded-3 text-sm fw-semibold"
                                >
                                    {cat.actionLabel}
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
