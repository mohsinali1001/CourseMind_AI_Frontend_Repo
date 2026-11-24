/**
 * Parses raw answer_rubric from backend (array of objects, array of strings, or multiline text)
 * into a structured list of rubric criteria items.
 */
function parseRubricItems(rubric, maxMarks) {
    if (!rubric) return [];

    if (Array.isArray(rubric)) {
        return rubric.map((item, idx) => {
            if (typeof item === 'object' && item !== null) {
                return {
                    title: item.criterion || item.title || `Criterion ${idx + 1}`,
                    description: item.description || item.points_description || '',
                    marks: item.marks ?? item.allocated_marks ?? null,
                };
            }
            return {
                title: `Criterion ${idx + 1}`,
                description: String(item),
                marks: null,
            };
        });
    }

    if (typeof rubric === 'string') {
        const lines = rubric
            .split(/\n+/)
            .map((l) => l.trim().replace(/^[-*•]\s*/, ''))
            .filter(Boolean);

        if (lines.length > 0) {
            return lines.map((line, idx) => {
                // Check if line contains mark annotations like (2 marks) or - 1 mark
                const markMatch = line.match(/\(?(\d+)\s*(?:marks?|pts?|points?)\)?/i);
                const marks = markMatch ? parseInt(markMatch[1], 10) : null;
                const cleanDesc = line.replace(/\(?(\d+)\s*(?:marks?|pts?|points?)\)?/i, '').trim();

                return {
                    title: `Point ${idx + 1}`,
                    description: cleanDesc || line,
                    marks,
                };
            });
        }
    }

    return [];
}

/**
 * ModelAnswerPanel - Self-Assessment comparison panel shown after submitting a written answer.
 * Presents the model answer / expected key points, structured rubric criteria, and marks breakdown.
 */
export default function ModelAnswerPanel({
    expectedAnswer = '',
    answerRubric = null,
    maxMarks = null,
    questionType = 'short_answer',
}) {
    const rubricItems = parseRubricItems(answerRubric, maxMarks);

    // Split expectedAnswer into key points if multiline or numbered
    const expectedPoints = typeof expectedAnswer === 'string'
        ? expectedAnswer
              .split(/\n+/)
              .map((p) => p.trim())
              .filter(Boolean)
        : Array.isArray(expectedAnswer)
        ? expectedAnswer
        : [];

    return (
        <div className="d-flex flex-column bg-white border border-line rounded-4 shadow-2xs overflow-hidden h-100">
            {/* Header: Title and Academic Benchmarks */}
            <div className="px-4 py-3 border-bottom border-line bg-light d-flex align-items-center justify-content-between flex-shrink-0">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-clipboard-check text-primary fs-6" aria-hidden="true" />
                    <h3 className="fs-6 fw-bold text-dark mb-0">Self-Assessment Reference</h3>
                </div>
                <span className="text-2xs text-secondary fw-semibold">Academic Benchmarks</span>
            </div>

            <div className="p-4 flex-grow-1 d-flex flex-column gap-4 overflow-y-auto">
                {/* 1. Mandatory Self-Assessment Guidance Notice */}
                <div className="p-3 rounded-3 bg-primary bg-opacity-10 border border-primary border-opacity-25 d-flex align-items-start gap-2.5">
                    <i className="bi bi-info-circle-fill text-primary flex-shrink-0 mt-0.5 fs-6" aria-hidden="true" />
                    <div className="text-xs text-dark lh-sm">
                        <strong className="d-block mb-1">Self-Review Guidance:</strong>
                        Your response is saved and recorded. This answer is not auto-graded. Compare your response against the model key points and evaluation rubric below to assess your mastery.
                    </div>
                </div>

                {/* 2. Expected Key Points / Model Answer */}
                {expectedAnswer && (
                    <div className="d-flex flex-column gap-2">
                        <div className="d-flex align-items-center justify-content-between">
                            <span className="text-2xs fw-bold text-secondary text-uppercase tracking-wider">
                                Expected Key Points
                            </span>
                            {maxMarks != null && (
                                <span className="badge badge-soft-primary rounded-pill text-2xs fw-semibold px-2 py-0.5">
                                    Max {maxMarks} Marks
                                </span>
                            )}
                        </div>

                        <div className="p-3.5 rounded-3 bg-light border border-light-subtle d-flex flex-column gap-2.5 text-xs text-dark lh-base">
                            {expectedPoints.length > 1 ? (
                                expectedPoints.map((point, idx) => (
                                    <div key={idx} className="d-flex align-items-start gap-2">
                                        <i className="bi bi-check-circle-fill text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                                        <span className="text-break">{point}</span>
                                    </div>
                                ))
                            ) : (
                                <div className="d-flex align-items-start gap-2">
                                    <i className="bi bi-check-circle-fill text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                                    <span className="text-break">{expectedAnswer}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* 3. Evaluation Rubric */}
                {rubricItems.length > 0 && (
                    <div className="d-flex flex-column gap-2">
                        <div className="d-flex align-items-center justify-content-between">
                            <span className="text-2xs fw-bold text-secondary text-uppercase tracking-wider">
                                Evaluation Rubric
                            </span>
                            {maxMarks != null && (
                                <span className="text-2xs fw-bold text-primary">
                                    Total: {maxMarks} Marks
                                </span>
                            )}
                        </div>

                        <div className="border border-light-subtle rounded-3 overflow-hidden divide-y divide-light-subtle">
                            {rubricItems.map((item, idx) => (
                                <div
                                    key={idx}
                                    className="p-3 bg-white d-flex align-items-center justify-content-between gap-3 border-bottom border-light-subtle last:border-0"
                                >
                                    <div className="min-w-0 flex-grow-1">
                                        <div className="text-xs fw-bold text-dark mb-0.5">
                                            {item.title}
                                        </div>
                                        {item.description && (
                                            <div className="text-2xs text-secondary lh-sm text-break">
                                                {item.description}
                                            </div>
                                        )}
                                    </div>

                                    {item.marks != null && (
                                        <span className="badge bg-light text-dark border border-light-subtle font-monospace text-2xs fw-bold px-2 py-1 rounded flex-shrink-0">
                                            {item.marks} {item.marks === 1 ? 'Mark' : 'Marks'}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

