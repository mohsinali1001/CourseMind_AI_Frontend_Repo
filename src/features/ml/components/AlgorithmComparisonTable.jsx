/**
 * Displays candidate algorithms evaluated during ML model selection.
 */
export function AlgorithmComparisonTable({ comparison = [], activeAlgorithm }) {
  if (!Array.isArray(comparison) || comparison.length === 0) {
    return (
      <div className="ml-empty-well">
        <div className="ml-empty-well__icon" aria-hidden="true">
          <i className="bi bi-cpu" />
        </div>
        <p className="small mb-0 text-secondary">
          Algorithm comparison will appear after your first training run.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="ml-eyebrow mb-2">Model Candidate Evaluation</div>
      <div className="ml-comparison-wrap">
        <div className="table-responsive">
          <table className="ml-comparison-table">
            <thead>
              <tr>
                <th scope="col">Candidate Algorithm</th>
                <th scope="col" className="text-end">
                  Selection Score
                </th>
                <th scope="col" className="text-end">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row, index) => {
                const isActive = Boolean(
                  row.selected || (activeAlgorithm && row.algorithm === activeAlgorithm)
                );
                const algorithmName = row.algorithm_label || row.label || row.algorithm || `Candidate ${index + 1}`;
                const hasScore =
                  typeof row.selection_score === 'number' && Number.isFinite(row.selection_score);

                return (
                  <tr
                    key={`${row.algorithm || algorithmName}-${index}`}
                    className={isActive ? 'ml-comparison-row--active' : undefined}
                  >
                    <td>
                      <div className="d-inline-flex align-items-center gap-2">
                        {isActive ? (
                          <span
                            className="ml-pill__dot bg-primary"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span>{algorithmName}</span>
                      </div>
                    </td>
                    <td className="text-end ml-tabular">
                      {hasScore ? row.selection_score.toFixed(3) : '—'}
                    </td>
                    <td className="text-end">
                      {isActive ? (
                        <span className="ml-pill ml-pill--active">Active</span>
                      ) : row.is_baseline ? (
                        <span className="small text-secondary fw-medium">Baseline</span>
                      ) : (
                        <span className="small text-secondary">Candidate</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AlgorithmComparisonTable;
