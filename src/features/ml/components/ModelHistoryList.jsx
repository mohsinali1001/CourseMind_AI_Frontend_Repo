import { useState } from 'react';
import { formatDate } from '@/utils/formatDate';

/**
 * Collapsible timeline of previously trained model versions.
 */
export function ModelHistoryList({ history = [] }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!Array.isArray(history) || history.length === 0) {
    return (
      <div className="ml-history">
        <div className="small text-secondary d-flex align-items-center gap-2 py-1">
          <i className="bi bi-clock-history" aria-hidden="true" />
          <span>No trained model versions recorded yet.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="ml-history">
      <button
        type="button"
        className="ml-history__toggle"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="d-inline-flex align-items-center gap-2">
          <i className="bi bi-clock-history" aria-hidden="true" />
          <span className="ml-tabular">
            Version history ({history.length} trained {history.length === 1 ? 'version' : 'versions'})
          </span>
        </span>
        <i
          className={`bi ${isOpen ? 'bi-chevron-up' : 'bi-chevron-down'}`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div className="ml-history__list" role="list" aria-label="Trained model versions">
          {history.map((item, index) => {
            const label = item.algorithm_label || item.algorithm || 'Trained Model';
            const trainedDate = formatDate(item.trained_at);
            const hasScore =
              typeof item.selection_score === 'number' && Number.isFinite(item.selection_score);
            const hasSamples =
              typeof item.n_training_samples === 'number' &&
              Number.isFinite(item.n_training_samples);

            return (
              <div
                key={`${item.version ?? index}-${item.algorithm || label}`}
                className="ml-history__item"
                role="listitem"
              >
                <div className="d-flex flex-wrap align-items-center gap-2">
                  {item.version != null ? (
                    <span className="ml-pill ml-pill--neutral ml-tabular">v{item.version}</span>
                  ) : null}
                  <span className="fw-semibold text-dark">{label}</span>
                  {item.is_active ? (
                    <span className="ml-pill ml-pill--active">Active</span>
                  ) : null}
                </div>

                <div className="d-flex flex-wrap align-items-center gap-3 text-secondary ml-tabular">
                  {hasScore ? <span>Score {item.selection_score.toFixed(3)}</span> : null}
                  {hasSamples ? (
                    <span>
                      {item.n_training_samples} {item.n_training_samples === 1 ? 'sample' : 'samples'}
                    </span>
                  ) : null}
                  {trainedDate ? <span>{trainedDate}</span> : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export default ModelHistoryList;
