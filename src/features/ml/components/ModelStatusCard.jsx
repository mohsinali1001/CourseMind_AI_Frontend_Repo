import { formatDate } from '@/utils/formatDate';

/**
 * Displays the active ML model summary card or the deterministic fallback state.
 */
export function ModelStatusCard({ activeModel, usingFallback = false, modelLabel }) {
  const isFallback = Boolean(usingFallback) || !activeModel;

  if (isFallback) {
    return (
      <section className="ml-status-well ml-status-well--fallback" aria-label={modelLabel || 'Model status'}>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
          <span className="ml-pill ml-pill--fallback">
            <span className="ml-pill__dot" aria-hidden="true" />
            Using fallback rules
          </span>
          <span className="small text-secondary fw-medium">Default baseline</span>
        </div>

        {modelLabel ? (
          <div className="ml-eyebrow mb-1">{modelLabel}</div>
        ) : null}

        <h3 className="h6 fw-bold mb-1 text-dark">Rule-Based Heuristic Active</h3>
        <p className="small text-secondary mb-0">
          No trained model yet. Predictions currently use deterministic baseline rules.
        </p>
      </section>
    );
  }

  const trainedDate = formatDate(activeModel.trained_at);
  const algorithmTitle = activeModel.algorithm_label || activeModel.algorithm || 'Trained Model';
  const sampleCount =
    typeof activeModel.n_training_samples === 'number' && Number.isFinite(activeModel.n_training_samples)
      ? activeModel.n_training_samples
      : null;

  return (
    <section className="ml-status-well ml-status-well--active" aria-label={modelLabel || 'Model status'}>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <span className="ml-pill ml-pill--active">
          <span className="ml-pill__dot" aria-hidden="true" />
          Active
          {activeModel.version != null ? (
            <span className="ml-tabular">· v{activeModel.version}</span>
          ) : null}
        </span>

        {trainedDate ? (
          <span className="small text-secondary ml-tabular">Trained {trainedDate}</span>
        ) : null}
      </div>

      <div className="d-flex flex-wrap align-items-end justify-content-between gap-2">
        <div>
          <div className="ml-eyebrow mb-1">
            {modelLabel ? `${modelLabel} · Active Architecture` : 'Active Architecture'}
          </div>
          <h3 className="h6 fw-bold mb-0 text-dark">{algorithmTitle}</h3>
        </div>

        {sampleCount != null ? (
          <span className="ml-pill ml-pill--neutral ml-tabular">
            {sampleCount} training {sampleCount === 1 ? 'sample' : 'samples'}
          </span>
        ) : null}
      </div>
    </section>
  );
}

export default ModelStatusCard;
