const METRIC_META = {
  macro_f1: { label: 'Macro F1 Score', format: 'decimal', icon: 'bi-graph-up-arrow' },
  weighted_f1: { label: 'Weighted F1 Score', format: 'decimal', icon: 'bi-bar-chart-line' },
  accuracy: { label: 'Accuracy', format: 'percent', icon: 'bi-bullseye' },
  cv_accuracy: { label: 'Cross-Val Accuracy', format: 'percent', icon: 'bi-diagram-3' },
  silhouette_score: { label: 'Silhouette Score', format: 'decimal3', icon: 'bi-grid-3x3-gap' },
  roc_auc: { label: 'ROC AUC', format: 'decimal3', icon: 'bi-activity' },
  auc: { label: 'AUC Score', format: 'decimal3', icon: 'bi-activity' },
  selection_score: { label: 'Selection Score', format: 'decimal3', icon: 'bi-award' },
  baseline_score: { label: 'Baseline Score', format: 'decimal3', icon: 'bi-sliders' },
  improvement_over_baseline: {
    label: 'Gain vs Baseline',
    format: 'signedDecimal3',
    icon: 'bi-arrow-up-right',
  },
  improvement_over_best_baseline: {
    label: 'Gain vs Baseline',
    format: 'signedDecimal3',
    icon: 'bi-arrow-up-right',
  },
  auc_improvement_over_best_baseline: {
    label: 'AUC Gain vs Baseline',
    format: 'signedDecimal3',
    icon: 'bi-arrow-up-right',
  },
  calibration_error: { label: 'Calibration Error', format: 'decimal3', icon: 'bi-speedometer2' },
  brier: { label: 'Brier Score', format: 'decimal3', icon: 'bi-speedometer2' },
  log_loss: { label: 'Log Loss', format: 'decimal3', icon: 'bi-calculator' },
  skill: { label: 'Skill Score', format: 'decimal3', icon: 'bi-award' },
  cv_folds: { label: 'CV Folds', format: 'integer', icon: 'bi-layers' },
  n_clusters: { label: 'Clusters', format: 'integer', icon: 'bi-collection' },
  inertia: { label: 'Inertia', format: 'decimal', icon: 'bi-bezier2' },
};

const OVERALL_SCALAR_KEYS = ['macro_f1', 'weighted_f1', 'accuracy'];
const TEST_SCALAR_KEYS = ['accuracy', 'auc', 'brier', 'log_loss', 'skill'];

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function toHumanLabel(key) {
  return key
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function formatMetricValue(value, format) {
  if (format === 'percent') {
    const pct = value >= 0 && value <= 1 ? value * 100 : value;
    return `${pct.toFixed(1)}%`;
  }
  if (format === 'decimal') {
    return value.toFixed(2);
  }
  if (format === 'decimal3') {
    return value.toFixed(3);
  }
  if (format === 'signedDecimal3') {
    return `${value >= 0 ? '+' : ''}${value.toFixed(3)}`;
  }
  if (format === 'integer') {
    return String(Math.round(value));
  }
  if (Number.isInteger(value)) {
    return String(value);
  }
  return value >= 0 && value <= 1 ? value.toFixed(3) : value.toFixed(2);
}

function extractMetricEntries(metrics) {
  if (!metrics || typeof metrics !== 'object' || Array.isArray(metrics)) {
    return [];
  }

  const collected = new Map();

  for (const [key, value] of Object.entries(metrics)) {
    if (isFiniteNumber(value)) {
      collected.set(key, value);
    }
  }

  if (metrics.overall && typeof metrics.overall === 'object' && !Array.isArray(metrics.overall)) {
    for (const key of OVERALL_SCALAR_KEYS) {
      if (!collected.has(key) && isFiniteNumber(metrics.overall[key])) {
        collected.set(key, metrics.overall[key]);
      }
    }
  }

  if (
    metrics.test_metrics &&
    typeof metrics.test_metrics === 'object' &&
    !Array.isArray(metrics.test_metrics)
  ) {
    for (const key of TEST_SCALAR_KEYS) {
      if (!collected.has(key) && isFiniteNumber(metrics.test_metrics[key])) {
        collected.set(key, metrics.test_metrics[key]);
      }
    }
  }

  return Array.from(collected.entries()).map(([key, value]) => {
    const meta = METRIC_META[key];
    return {
      key,
      label: meta?.label || toHumanLabel(key),
      icon: meta?.icon || 'bi-bar-chart',
      formattedValue: formatMetricValue(value, meta?.format),
    };
  });
}

/**
 * Renders a 2-column grid of truthful numeric evaluation metrics from the model card.
 */
export function MetricsPanel({ metrics }) {
  const entries = extractMetricEntries(metrics);
  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="ml-metrics-grid" role="list" aria-label="Model evaluation metrics">
      {entries.map((entry) => (
        <div key={entry.key} className="ml-metric-tile" role="listitem">
          <div className="ml-metric-tile__header">
            <span className="ml-metric-tile__label">{entry.label}</span>
            <i className={`bi ${entry.icon} ml-metric-tile__icon`} aria-hidden="true" />
          </div>
          <div className="ml-metric-tile__value">{entry.formattedValue}</div>
        </div>
      ))}
    </div>
  );
}

export default MetricsPanel;
