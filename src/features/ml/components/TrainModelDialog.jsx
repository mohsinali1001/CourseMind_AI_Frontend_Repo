import { useId, useState } from 'react';
import { Modal as BsModal } from 'react-bootstrap';

/**
 * Reusable training configuration modal shared across course ML models and admin global models.
 */
export function TrainModelDialog({
  show,
  onClose,
  title,
  description,
  showIncludeAiLinks = false,
  datasetSummary,
  isPending = false,
  errorMessage = null,
  onSubmit,
}) {
  const [includeAiLinks, setIncludeAiLinks] = useState(false);
  const [force, setForce] = useState(false);

  const includeAiId = useId();
  const forceId = useId();

  const handleEnter = () => {
    setIncludeAiLinks(false);
    setForce(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isPending) return;

    const payload = { force };
    if (showIncludeAiLinks) {
      payload.include_ai_links = includeAiLinks;
    }
    onSubmit?.(payload);
  };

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
            <i className="bi bi-cpu" />
          </span>
          <BsModal.Title as="h2" className="h5 fw-bold text-dark mb-0 text-truncate">
            {title}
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
          {description ? (
            <p className="small text-secondary mb-3" style={{ lineHeight: 1.55 }}>
              {description}
            </p>
          ) : null}

          <div className="d-flex flex-column gap-2">
            {showIncludeAiLinks ? (
              <label htmlFor={includeAiId} className="ml-option-box">
                <input
                  id={includeAiId}
                  type="checkbox"
                  className="form-check-input mt-1 flex-shrink-0"
                  checked={includeAiLinks}
                  onChange={(e) => setIncludeAiLinks(e.target.checked)}
                  disabled={isPending}
                />
                <span>
                  <span className="d-block fw-semibold text-dark small">
                    Include AI-suggested topic links
                  </span>
                  <span className="d-block text-secondary" style={{ fontSize: '0.78125rem' }}>
                    Off by default. Enabling this trains on unconfirmed AI guesses, which may reduce
                    accuracy.
                  </span>
                </span>
              </label>
            ) : null}

            <label htmlFor={forceId} className="ml-option-box">
              <input
                id={forceId}
                type="checkbox"
                className="form-check-input mt-1 flex-shrink-0"
                checked={force}
                onChange={(e) => setForce(e.target.checked)}
                disabled={isPending}
              />
              <span>
                <span className="d-block fw-semibold text-dark small">
                  Force replace active model
                </span>
                <span className="d-block text-secondary" style={{ fontSize: '0.78125rem' }}>
                  Off by default. Replaces your current active model even if the newly trained model
                  scores lower.
                </span>
              </span>
            </label>
          </div>

          <div className="ml-telemetry-strip mt-3 ml-tabular">
            <span className="d-inline-flex align-items-center gap-2 text-secondary">
              <i className="bi bi-stopwatch text-primary" aria-hidden="true" />
              <span>
                Est. duration: <strong className="text-dark">Up to 60 seconds</strong>
              </span>
            </span>

            {datasetSummary ? (
              <span className="text-secondary">
                Dataset: <strong className="text-dark">{datasetSummary}</strong>
              </span>
            ) : null}
          </div>

          {errorMessage ? (
            <div className="alert alert-danger small py-2 px-3 mt-3 mb-0" role="alert">
              <i className="bi bi-exclamation-circle me-2" aria-hidden="true" />
              {errorMessage}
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
            Cancel
          </button>

          <button
            type="submit"
            className="btn ml-btn-gradient px-3 d-inline-flex align-items-center gap-2"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                <span>Training model…</span>
              </>
            ) : (
              <>
                <i className="bi bi-play-fill" aria-hidden="true" />
                <span>Start Training</span>
              </>
            )}
          </button>
        </BsModal.Footer>
      </form>
    </BsModal>
  );
}

export default TrainModelDialog;
