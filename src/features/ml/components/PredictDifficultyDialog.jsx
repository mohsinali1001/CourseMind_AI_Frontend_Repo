import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal as BsModal } from 'react-bootstrap';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { useDifficultyStatus } from '../hooks/useDifficultyStatus';
import { usePredictDifficulty } from '../hooks/usePredictDifficulty';
import { DifficultyBadge } from './DifficultyBadge';

/**
 * Modal dialog for running ML difficulty prediction on past-paper questions.
 */
export function PredictDifficultyDialog({ show, onClose, courseId, questions = [] }) {
  const [scope, setScope] = useState('missing');
  const [minConfidencePct, setMinConfidencePct] = useState(60);
  const [saveResults, setSaveResults] = useState(true);
  const [submittedSave, setSubmittedSave] = useState(true);

  const scopeMissingId = useId();
  const scopeAllId = useId();
  const sliderId = useId();
  const saveSwitchId = useId();

  const { data: statusData, isLoading: statusLoading } = useDifficultyStatus(courseId, {
    enabled: show,
  });
  const {
    mutateAsync: predictDifficulty,
    data: resultData,
    isPending,
    errorMessage,
    reset,
  } = usePredictDifficulty(courseId);

  const loadedQuestionIds = questions.map((q) => q.id).filter(Boolean).slice(0, 200);
  const unpredictedCount = questions.filter((q) => !q.predicted_difficulty).length;
  const activeModel = statusData?.active_model ?? null;
  const usingFallback = Boolean(statusData?.using_fallback) || !activeModel;
  const modelsConsoleUrl = courseId
    ? `${coursePath(courseId, COURSE_TAB.INSIGHTS)}?view=models`
    : '#';

  const handleEnter = () => {
    setScope('missing');
    setMinConfidencePct(60);
    setSaveResults(true);
    setSubmittedSave(true);
    reset();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isPending || !courseId) return;

    const payload = {
      save: saveResults,
      min_confidence: Number((minConfidencePct / 100).toFixed(2)),
    };

    if (scope === 'all' && loadedQuestionIds.length > 0) {
      payload.question_ids = loadedQuestionIds;
    }

    setSubmittedSave(saveResults);
    try {
      const response = await predictDifficulty(payload);
      const needsReviewCount = response?.needs_review_count ?? 0;
      const savedCount = response?.saved_count ?? 0;
      const usedTrainedModel = response?.model_used === 'difficulty';

      if (saveResults && usedTrainedModel && savedCount > 0 && needsReviewCount === 0) {
        onClose?.();
      }
    } catch {
      // usePredictDifficulty displays toast and exposes errorMessage inside modal.
    }
  };

  const resultItems = Array.isArray(resultData?.items) ? resultData.items : [];

  return (
    <BsModal
      show={show}
      onHide={isPending ? undefined : onClose}
      onEnter={handleEnter}
      centered
      backdrop={isPending ? 'static' : true}
      keyboard={!isPending}
      className="cm-modal"
      dialogClassName="rounded-4"
      contentClassName="border-0 shadow-lg rounded-4 overflow-hidden"
    >
      <div className="ml-modal-accent" aria-hidden="true" />

      <BsModal.Header className="border-0 px-4 pt-4 pb-2 d-flex align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-2 min-w-0">
          <span className="ml-modal-icon" aria-hidden="true">
            <i className="bi bi-sliders" />
          </span>
          <BsModal.Title as="h2" className="h5 fw-bold text-dark mb-0 text-truncate">
            Predict Question Difficulty
          </BsModal.Title>
        </div>

        <button
          type="button"
          className="btn-close"
          aria-label="Close"
          onClick={onClose}
          disabled={isPending}
        />
      </BsModal.Header>

      <form onSubmit={handleSubmit} noValidate>
        <BsModal.Body className="px-4 py-3">
          {/* Model Status Notice */}
          <div className="ml-telemetry-strip mb-3 align-items-start">
            <i className="bi bi-cpu text-primary mt-1 flex-shrink-0" aria-hidden="true" />
            <div className="small text-secondary flex-grow-1" style={{ lineHeight: 1.5 }}>
              {statusLoading ? (
                <span>Checking active difficulty model…</span>
              ) : !usingFallback && activeModel ? (
                <>
                  Using{' '}
                  <strong className="text-dark">
                    {activeModel.algorithm_label || activeModel.algorithm} (v{activeModel.version})
                  </strong>
                  . Predictions are model estimates, not lecturer-assigned grades.
                </>
              ) : (
                <>
                  Fallback rules are currently active (predictions are previewed only and will not
                  be saved until a model is trained). Predictions are model estimates, not
                  lecturer-assigned grades.{' '}
                  {courseId ? (
                    <Link
                      to={modelsConsoleUrl}
                      onClick={onClose}
                      className="fw-semibold text-decoration-none"
                    >
                      Manage models →
                    </Link>
                  ) : null}
                </>
              )}
            </div>
          </div>

          {/* Scope Selection Radios */}
          <div className="d-flex flex-column gap-2 mb-3">
            <label
              htmlFor={scopeMissingId}
              className={`ml-predict-scope-card ${
                scope === 'missing' ? 'ml-predict-scope-card--active' : ''
              }`}
            >
              <input
                id={scopeMissingId}
                type="radio"
                name="difficulty-prediction-scope"
                className="form-check-input mt-1 flex-shrink-0"
                checked={scope === 'missing'}
                onChange={() => setScope('missing')}
                disabled={isPending}
              />
              <span>
                <span className="d-block fw-semibold text-dark small ml-tabular">
                  Predict missing only
                  {unpredictedCount > 0 ? ` (${unpredictedCount} on page)` : ''}
                </span>
                <span className="d-block text-secondary" style={{ fontSize: '0.78125rem' }}>
                  Runs only on past-paper questions without a saved predicted difficulty.
                </span>
              </span>
            </label>

            <label
              htmlFor={scopeAllId}
              className={`ml-predict-scope-card ${
                scope === 'all' ? 'ml-predict-scope-card--active' : ''
              }`}
            >
              <input
                id={scopeAllId}
                type="radio"
                name="difficulty-prediction-scope"
                className="form-check-input mt-1 flex-shrink-0"
                checked={scope === 'all'}
                onChange={() => setScope('all')}
                disabled={isPending || loadedQuestionIds.length === 0}
              />
              <span>
                <span className="d-block fw-semibold text-dark small ml-tabular">
                  Predict all loaded questions ({loadedQuestionIds.length})
                </span>
                <span className="d-block text-secondary" style={{ fontSize: '0.78125rem' }}>
                  Re-evaluates loaded questions to refresh predicted difficulty estimates.
                </span>
              </span>
            </label>
          </div>

          {/* Confidence Slider & Save Switch */}
          <div className="row g-3 align-items-center">
            <div className="col-12 col-sm-6">
              <div className="d-flex align-items-center justify-content-between mb-1">
                <label htmlFor={sliderId} className="ml-eyebrow mb-0">
                  Minimum confidence
                </label>
                <span className="small fw-bold text-primary ml-tabular">
                  {minConfidencePct}%
                </span>
              </div>
              <input
                id={sliderId}
                type="range"
                className="form-range"
                min={30}
                max={95}
                step={5}
                value={minConfidencePct}
                onChange={(e) => setMinConfidencePct(Number(e.target.value))}
                disabled={isPending}
              />
              <div className="text-secondary ml-tabular" style={{ fontSize: '0.75rem' }}>
                Below {minConfidencePct}% shows as <strong className="text-dark">Unsure</strong>.
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <div className="ml-telemetry-strip">
                <div>
                  <label
                    htmlFor={saveSwitchId}
                    className="d-block fw-semibold text-dark small mb-0"
                    style={{ cursor: isPending ? 'default' : 'pointer' }}
                  >
                    Save results
                  </label>
                  <span className="text-secondary" style={{ fontSize: '0.75rem' }}>
                    {usingFallback ? 'Requires trained model' : 'Persist predicted labels'}
                  </span>
                </div>
                <div className="form-check form-switch mb-0">
                  <input
                    id={saveSwitchId}
                    type="checkbox"
                    role="switch"
                    className="form-check-input"
                    checked={saveResults}
                    onChange={(e) => setSaveResults(e.target.checked)}
                    disabled={isPending}
                  />
                </div>
              </div>
            </div>
          </div>

          {errorMessage ? (
            <div className="alert alert-danger small py-2 px-3 mt-3 mb-0" role="alert">
              <i className="bi bi-exclamation-circle me-2" aria-hidden="true" />
              {errorMessage}
            </div>
          ) : null}

          {/* Returned Prediction / Unsure Items List */}
          {resultData ? (
            <div className="mt-3 pt-3 border-top">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                <span className="ml-eyebrow">
                  Prediction Results ({resultItems.length})
                </span>
                <span className="small text-secondary ml-tabular">
                  {resultData.saved_count ?? 0} saved
                  {(resultData.needs_review_count ?? 0) > 0
                    ? ` · ${resultData.needs_review_count} unsure`
                    : ''}
                </span>
              </div>

              {resultItems.length === 0 ? (
                <div className="small text-secondary py-2">
                  No eligible questions matched the selected prediction scope.
                </div>
              ) : (
                <div
                  className="d-flex flex-column gap-2 overflow-auto pe-1"
                  style={{ maxHeight: '13rem' }}
                >
                  {resultItems.map((item) => {
                    const qNum = item.question_number
                      ? /^q/i.test(String(item.question_number).trim())
                        ? item.question_number
                        : `Q${item.question_number}`
                      : 'Question';

                    return (
                      <div
                        key={item.question_id}
                        className="p-2.5 rounded-3 border bg-light-subtle d-flex flex-column gap-1.5"
                      >
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                          <span className="small fw-semibold text-dark ml-tabular">{qNum}</span>
                          <div className="d-flex align-items-center gap-2">
                            <DifficultyBadge
                              difficulty={item.needs_review ? 'unsure' : item.predicted_difficulty}
                              confidence={item.confidence}
                              modelVersion={resultData.model_version}
                            />
                            <span className="small text-secondary">
                              {item.saved
                                ? 'Saved'
                                : !submittedSave
                                  ? 'Preview'
                                  : item.needs_review
                                    ? 'Below threshold'
                                    : 'Not saved'}
                            </span>
                          </div>
                        </div>
                        <p className="small text-secondary mb-0 line-clamp-2">
                          {item.question_text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}
        </BsModal.Body>

        <BsModal.Footer className="border-0 px-4 pb-4 pt-2 d-flex align-items-center justify-content-end gap-2 bg-transparent">
          <button
            type="button"
            className="btn btn-outline-secondary px-3"
            onClick={onClose}
            disabled={isPending}
          >
            {resultData ? 'Close' : 'Cancel'}
          </button>

          <button
            type="submit"
            className="btn ml-btn-gradient px-3 d-inline-flex align-items-center gap-2"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                <span>Predicting difficulty…</span>
              </>
            ) : (
              <>
                <i className="bi bi-play-fill" aria-hidden="true" />
                <span>Run Prediction</span>
              </>
            )}
          </button>
        </BsModal.Footer>
      </form>
    </BsModal>
  );
}

export default PredictDifficultyDialog;
