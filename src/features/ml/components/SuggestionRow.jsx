import { formatConfidence } from '@/utils/formatConfidence';

function formatQuestionNumber(questionNumber) {
  if (questionNumber === null || questionNumber === undefined || questionNumber === '') {
    return 'Question';
  }
  const raw = String(questionNumber).trim();
  return /^q/i.test(raw) ? raw : `Q${raw}`;
}

function getConfidenceToneClass(confidence, needsReview) {
  if (needsReview || confidence?.tier === 'Low') {
    return 'ml-suggestion-badge ml-suggestion-badge--review';
  }
  if (confidence?.tier === 'High') {
    return 'ml-suggestion-badge ml-suggestion-badge--high';
  }
  return 'ml-suggestion-badge ml-suggestion-badge--medium';
}

/**
 * Renders one past-paper question row inside SuggestTopicsDrawer with
 * accessible confidence tier + percentage, snippet, and suggested topic chips.
 */
export function SuggestionRow({ item, checked = false, onToggle, disabled = false }) {
  if (!item) return null;

  const suggestions = Array.isArray(item.suggestions) ? item.suggestions : [];
  const topSuggestion = suggestions[0] ?? null;
  const secondarySuggestions = suggestions.slice(1);
  const topScore = topSuggestion?.probability ?? topSuggestion?.confidence;
  const topConfidence = formatConfidence(topScore);

  const isCheckboxDisabled = disabled || suggestions.length === 0 || Boolean(item.already_mapped);
  const questionLabel = formatQuestionNumber(item.question_number);
  const checkboxId = `ml-suggest-q-${item.question_id}`;

  return (
    <article
      className={`ml-suggestion-card ${checked ? 'ml-suggestion-card--selected' : ''}`}
      aria-label={questionLabel}
    >
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <div className="d-flex align-items-center gap-2">
          <input
            id={checkboxId}
            type="checkbox"
            className="form-check-input mt-0"
            checked={checked}
            disabled={isCheckboxDisabled}
            onChange={() => onToggle?.(item.question_id)}
            aria-label={`Select ${questionLabel}`}
          />
          <label
            htmlFor={checkboxId}
            className="small fw-semibold text-dark ml-tabular mb-0"
            style={{ cursor: isCheckboxDisabled ? 'default' : 'pointer' }}
          >
            {questionLabel}
          </label>
          {item.already_mapped ? (
            <span className="ml-pill ml-pill--neutral">Already mapped</span>
          ) : null}
        </div>

        {topConfidence ? (
          <span className={`${getConfidenceToneClass(topConfidence, item.needs_review)} ml-tabular`}>
            <span className="ml-pill__dot" aria-hidden="true" />
            {item.needs_review
              ? `Low confidence • ${topConfidence.percent} • Needs review`
              : `${topConfidence.tier} confidence • ${topConfidence.percent}`}
          </span>
        ) : item.needs_review ? (
          <span className="ml-suggestion-badge ml-suggestion-badge--review">
            <span className="ml-pill__dot" aria-hidden="true" />
            Low confidence • Needs review
          </span>
        ) : null}
      </div>

      <p className="ml-suggestion-card__text mb-3">
        {item.question_text || 'Question text unavailable.'}
      </p>

      {suggestions.length === 0 ? (
        <div className="small text-secondary d-inline-flex align-items-center gap-1">
          <i className="bi bi-dash-circle" aria-hidden="true" />
          <span>No matching topic found</span>
        </div>
      ) : (
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className="ml-topic-suggestion-pill ml-tabular">
            <i className="bi bi-stars" aria-hidden="true" />
            <span>{topSuggestion.topic_title}</span>
            {topConfidence ? <span className="opacity-75">{topConfidence.percent}</span> : null}
          </span>

          {secondarySuggestions.map((alt) => {
            const altConf = formatConfidence(alt.probability ?? alt.confidence);
            return (
              <span
                key={alt.topic_id || alt.topic_title}
                className="ml-pill ml-pill--neutral ml-tabular"
              >
                <span>{alt.topic_title}</span>
                {altConf ? <span className="text-secondary">({altConf.percent})</span> : null}
              </span>
            );
          })}
        </div>
      )}
    </article>
  );
}

export default SuggestionRow;
