import { useId } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { formatConfidencePercent } from '@/utils/formatConfidence';

const DIFFICULTY_META = Object.freeze({
  easy: { label: 'Easy', modifier: 'easy' },
  medium: { label: 'Medium', modifier: 'medium' },
  hard: { label: 'Hard', modifier: 'hard' },
  unsure: { label: 'Unsure', modifier: 'unsure' },
});

const TOOLTIP_TEXT = 'Predicted by a model, not set by your lecturer';

/**
 * Displays a predicted difficulty pill badge with confidence percentage
 * and an accessible non-authoritative ML tooltip.
 */
export function DifficultyBadge({
  difficulty,
  confidence,
  modelVersion,
  showEmptyDash = false,
}) {
  const tooltipId = useId();

  if (!difficulty) {
    return showEmptyDash ? <span className="text-muted">—</span> : null;
  }

  const normalizedKey = String(difficulty).trim().toLowerCase();
  const meta = DIFFICULTY_META[normalizedKey] || DIFFICULTY_META.unsure;
  const pctText = formatConfidencePercent(confidence);

  const label = pctText ? `Predicted: ${meta.label} • ${pctText}` : `Predicted: ${meta.label}`;
  const ariaLabel =
    modelVersion != null
      ? `${label} (Model v${modelVersion}). ${TOOLTIP_TEXT}`
      : `${label}. ${TOOLTIP_TEXT}`;

  return (
    <OverlayTrigger
      placement="top"
      trigger={['hover', 'focus']}
      overlay={<Tooltip id={tooltipId}>{TOOLTIP_TEXT}</Tooltip>}
    >
      <span
        tabIndex={0}
        className={`ml-difficulty-badge ml-difficulty-badge--${meta.modifier} ml-tabular`}
        aria-label={ariaLabel}
        data-model-version={modelVersion ?? undefined}
      >
        <span className="ml-difficulty-badge__dot" aria-hidden="true" />
        <span>{label}</span>
      </span>
    </OverlayTrigger>
  );
}

export default DifficultyBadge;
