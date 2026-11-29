import { READINESS_TRENDS } from '../constants';

/**
 * Displays directional readiness trend icon + text label strictly from server item fields.
 */
export function TrendLabel({ trend, delta }) {
  const trendKey =
    typeof trend === 'object' && trend !== null ? trend.label : trend;
  const meta =
    (trendKey && READINESS_TRENDS[trendKey]) || {
      label: trendKey ? String(trendKey).replace(/_/g, ' ') : 'Steady',
      variant: 'neutral',
      icon: 'bi-dash',
    };

  const tone =
    meta.variant === 'success'
      ? 'improving'
      : meta.variant === 'danger'
        ? 'declining'
        : 'steady';

  return (
    <div className="d-inline-flex flex-column">
      <span className={`ml-trend-label ml-trend-label--${tone}`}>
        <i className={`bi ${meta.icon}`} aria-hidden="true" />
        <span>{meta.label}</span>
      </span>
      {delta ? (
        <span className="text-secondary ml-tabular" style={{ fontSize: '0.75rem' }}>
          {delta}
        </span>
      ) : null}
    </div>
  );
}

export default TrendLabel;
