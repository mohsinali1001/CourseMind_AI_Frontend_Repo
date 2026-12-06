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
        <div className="pp-pedagogical-note">
            <div className="pp-pedagogical-note__icon" aria-hidden="true">
                <i className="bi bi-lightbulb" />
            </div>
            <div className="pp-pedagogical-note__body">
                <span className="fw-bold text-dark">Pedagogical Rule:</span> Only{' '}
                <strong className="text-success">reviewed</strong> questions that are mapped to a syllabus topic,
                from ready past-paper documents, count toward topic frequency and exam probability insights.
                {unmappedReviewedCount > 0 && onSuggestTopics ? (
                    <button
                        type="button"
                        className="pp-pedagogical-note__cta"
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
