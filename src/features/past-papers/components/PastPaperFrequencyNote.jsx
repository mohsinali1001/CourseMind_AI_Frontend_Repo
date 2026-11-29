/**
 * Required Grounding Rule / Pedagogical Notice banner.
 * Mandated by Stage 04 spec:
 * "Only reviewed questions that are mapped to a topic, from ready past-paper documents, count toward topic frequency."
 */
export default function PastPaperFrequencyNote({
    unmappedReviewedCount = 0,
    onSuggestTopics,
}) {
    return (
        <div className="d-flex align-items-start gap-2.5 p-3 rounded-4 bg-light border border-light-subtle mb-4">
            <div
                className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 mt-0.5"
                style={{ width: 26, height: 26 }}
            >
                <i className="bi bi-lightbulb text-primary" style={{ fontSize: '0.8125rem' }} aria-hidden="true" />
            </div>
            <div className="text-secondary text-sm">
                <span className="fw-bold text-dark">Pedagogical Rule:</span> Only{' '}
                <strong className="text-success">reviewed</strong> questions that are mapped to a syllabus topic,
                from ready past-paper documents, count toward topic frequency and exam probability insights.
                {unmappedReviewedCount > 0 && onSuggestTopics ? (
                    <button
                        type="button"
                        className="btn btn-link btn-sm p-0 ms-2 align-baseline fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
                        onClick={onSuggestTopics}
                    >
                        <i className="bi bi-stars" aria-hidden="true" />
                        <span>
                            Suggest topics for {unmappedReviewedCount}{' '}
                            {unmappedReviewedCount === 1 ? 'question' : 'questions'}
                        </span>
                    </button>
                ) : null}
            </div>
        </div>
    );
}
