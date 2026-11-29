import { READINESS_BANDS } from '../constants';

const BAND_META = Object.freeze({
  high: { label: READINESS_BANDS.high.label, tone: 'strong' },
  strong: { label: 'Strong', tone: 'strong' },
  medium: { label: READINESS_BANDS.medium.label, tone: 'developing' },
  developing: { label: 'Developing', tone: 'developing' },
  low: { label: READINESS_BANDS.low.label, tone: 'weak' },
  weak: { label: 'Weak', tone: 'weak' },
});

/**
 * Accessible readiness band badge displaying both text label and semantic colors.
 */
export function ReadinessBandBadge({ band }) {
  if (!band) {
    return (
      <span className="ml-band-badge ml-band-badge--neutral">
        Not Assessed
      </span>
    );
  }

  const key = String(band).trim().toLowerCase();
  const meta = BAND_META[key];

  if (!meta) {
    return (
      <span className="ml-band-badge ml-band-badge--neutral">
        {String(band)}
      </span>
    );
  }

  return (
    <span className={`ml-band-badge ml-band-badge--${meta.tone}`}>
      {meta.label}
    </span>
  );
}

export default ReadinessBandBadge;
