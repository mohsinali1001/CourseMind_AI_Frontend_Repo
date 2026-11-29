import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { pastPaperKeys } from '@/features/past-papers/hooks/pastPaperKeys';
import { formatConfidencePercent } from '@/utils/formatConfidence';
import { getRequestId } from '@/utils/getErrorMessage';
import { useClassifyQuestions } from '../hooks/useClassifyQuestions';
import { SuggestionRow } from './SuggestionRow';

function isItemSelectable(item) {
  return Boolean(
    item?.question_id &&
      !item.already_mapped &&
      Array.isArray(item.suggestions) &&
      item.suggestions.length > 0
  );
}

function getDefaultSelectedIds(items) {
  const next = new Set();
  for (const item of items) {
    if (isItemSelectable(item) && !item.needs_review) {
      next.add(item.question_id);
    }
  }
  return next;
}

/**
 * Slide-over drawer for previewing (save: false) and batch saving (save: true)
 * AI topic suggestions on past-paper questions.
 */
export function SuggestTopicsDrawer({ show, onClose, courseId }) {
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [savingMode, setSavingMode] = useState(null);
  const selectAllRef = useRef(null);
  const isMountedRef = useRef(true);
  const selectAllId = useId();
  const titleId = useId();
  const queryClient = useQueryClient();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const previewMutation = useClassifyQuestions(courseId);
  const saveMutation = useClassifyQuestions(courseId);

  const {
    mutate: runPreview,
    data,
    isPending: isPreviewPending,
    isError: isPreviewError,
    error: previewError,
    errorMessage: previewErrorMessage,
    reset: resetPreview,
  } = previewMutation;

  const {
    mutateAsync: runSave,
    isPending: isSaving,
    errorMessage: saveErrorMessage,
    reset: resetSave,
  } = saveMutation;

  useEffect(() => {
    if (!show || !courseId) return undefined;

    let cancelled = false;
    resetSave();
    runPreview(
      { save: false },
      {
        onSuccess: (result) => {
          if (cancelled) return;
          const nextItems = Array.isArray(result?.items) ? result.items : [];
          setSelectedIds(getDefaultSelectedIds(nextItems));
        },
      }
    );

    return () => {
      cancelled = true;
    };
  }, [show, courseId, runPreview, resetSave]);

  const items = Array.isArray(data?.items) ? data.items : [];
  const selectableItems = items.filter(isItemSelectable);
  const selectedQuestionIds = selectableItems
    .filter((item) => selectedIds.has(item.question_id))
    .map((item) => item.question_id);
  const selectedCount = selectedQuestionIds.length;
  const allSelected = selectableItems.length > 0 && selectedCount === selectableItems.length;
  const partiallySelected = selectedCount > 0 && selectedCount < selectableItems.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = partiallySelected;
    }
  }, [partiallySelected]);

  const handleToggleRow = (questionId) => {
    if (isSaving) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  const handleToggleAll = () => {
    if (isSaving) return;
    if (allSelected) {
      setSelectedIds(new Set());
      return;
    }
    const next = new Set();
    for (const item of selectableItems) {
      next.add(item.question_id);
    }
    setSelectedIds(next);
  };

  const handleRetry = () => {
    if (!courseId) return;
    resetSave();
    runPreview(
      { save: false },
      {
        onSuccess: (result) => {
          const nextItems = Array.isArray(result?.items) ? result.items : [];
          setSelectedIds(getDefaultSelectedIds(nextItems));
        },
      }
    );
  };

  const handleSaveBatch = async (mode, payload) => {
    if (isSaving || !courseId) return;
    setSavingMode(mode);
    try {
      const result = await runSave(payload);
      await queryClient.invalidateQueries({ queryKey: pastPaperKeys.course(courseId) });

      if (!isMountedRef.current) return;
      const savedCount = typeof result?.saved_count === 'number' ? result.saved_count : 0;
      toast.success(
        `Saved ${savedCount} topic ${savedCount === 1 ? 'suggestion' : 'suggestions'} for review.`
      );
      onClose?.();
    } catch {
      // useClassifyQuestions shows toast on save error and exposes saveErrorMessage.
    } finally {
      if (isMountedRef.current) {
        setSavingMode(null);
      }
    }
  };

  const handleExited = () => {
    setSelectedIds(new Set());
    setSavingMode(null);
    resetPreview();
    resetSave();
  };

  const isFallback =
    data?.model_used === 'fallback_keyword' ||
    data?.model_used === 'fallback_rules' ||
    data?.model_version == null;
  const modelDisplayName = data?.algorithm_label || data?.algorithm || 'Trained model';
  const minConfidence = typeof data?.min_confidence === 'number' ? data.min_confidence : 0.75;
  const thresholdLabel = formatConfidencePercent(minConfidence) || '75%';
  const notFoundCount = Array.isArray(data?.not_found) ? data.not_found.length : 0;
  const canRunBatchSave = !isPreviewPending && !isPreviewError && items.length > 0 && !isSaving;
  const modelsConsoleUrl = courseId
    ? `${coursePath(courseId, COURSE_TAB.INSIGHTS)}?view=models`
    : '#';

  return (
    <Offcanvas
      show={show}
      onHide={isSaving ? undefined : onClose}
      onExited={handleExited}
      backdrop={isSaving ? 'static' : true}
      keyboard={!isSaving}
      placement="end"
      className="ml-suggest-drawer"
      aria-labelledby={titleId}
    >
      <Offcanvas.Header className="ml-suggest-drawer__header">
        <div className="w-100">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <div className="d-flex align-items-center gap-2 min-w-0">
              <span className="ml-modal-icon" aria-hidden="true">
                <i className="bi bi-stars" />
              </span>
              <h2 id={titleId} className="h5 fw-bold text-dark mb-0 text-truncate">
                AI Topic Suggestions
              </h2>
            </div>

            <button
              type="button"
              className="btn-close"
              aria-label="Close AI topic suggestions"
              onClick={onClose}
              disabled={isSaving}
            />
          </div>

          {data ? (
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-2 pt-1">
              <span className={`ml-pill ${isFallback ? 'ml-pill--fallback' : 'ml-pill--active'}`}>
                <span className="ml-pill__dot" aria-hidden="true" />
                {isFallback
                  ? 'Model: Fallback rules'
                  : `Model: ${modelDisplayName}${data.model_version != null ? ` (v${data.model_version})` : ''}`}
              </span>

              {isFallback && courseId ? (
                <Link
                  to={modelsConsoleUrl}
                  onClick={onClose}
                  className="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
                >
                  <span>Using fallback rules? Train model</span>
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      </Offcanvas.Header>

      <Offcanvas.Body className="ml-suggest-drawer__body">
        {isPreviewPending ? (
          <div className="d-flex flex-column gap-3" aria-busy="true" aria-label="Loading suggestions">
            <div className="cm-skeleton" style={{ width: '100%', height: '3.75rem' }} />
            {[1, 2, 3, 4].map((slot) => (
              <div key={slot} className="ml-suggestion-card">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div className="cm-skeleton" style={{ width: '28%', height: '1rem' }} />
                  <div className="cm-skeleton" style={{ width: '36%', height: '1.25rem' }} />
                </div>
                <div className="cm-skeleton mb-2" style={{ width: '100%', height: '1rem' }} />
                <div className="cm-skeleton mb-3" style={{ width: '82%', height: '1rem' }} />
                <div className="cm-skeleton" style={{ width: '44%', height: '1.5rem' }} />
              </div>
            ))}
          </div>
        ) : null}

        {!isPreviewPending && isPreviewError ? (
          <ErrorState
            title="Could not generate topic suggestions"
            message={previewErrorMessage}
            onRetry={handleRetry}
            requestId={getRequestId(previewError)}
          />
        ) : null}

        {!isPreviewPending && !isPreviewError && data && items.length === 0 ? (
          <EmptyState
            icon="bi-check2-circle"
            iconVariant="primary"
            title="No unmapped questions to classify"
            description="All eligible past-paper questions already have topic mappings, or no questions are ready to classify yet."
          />
        ) : null}

        {!isPreviewPending && !isPreviewError && items.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            <div className="ml-honesty-banner">
              <i className="bi bi-info-circle-fill text-primary flex-shrink-0 mt-1" aria-hidden="true" />
              <p className="small text-secondary mb-0" style={{ lineHeight: 1.5 }}>
                AI-suggested topics are previews and will not alter insights, mastery graphs, or
                question analytics until you confirm them.
              </p>
            </div>

            {notFoundCount > 0 ? (
              <div className="small text-secondary d-flex align-items-center gap-2 px-1">
                <i className="bi bi-info-circle" aria-hidden="true" />
                <span className="ml-tabular">
                  {notFoundCount} requested {notFoundCount === 1 ? 'question was' : 'questions were'} not
                  found in this course.
                </span>
              </div>
            ) : null}

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 py-1">
              <label
                htmlFor={selectAllId}
                className="d-inline-flex align-items-center gap-2 small fw-semibold text-dark mb-0"
                style={{ cursor: selectableItems.length > 0 && !isSaving ? 'pointer' : 'default' }}
              >
                <input
                  ref={selectAllRef}
                  id={selectAllId}
                  type="checkbox"
                  className="form-check-input mt-0"
                  checked={allSelected}
                  disabled={selectableItems.length === 0 || isSaving}
                  onChange={handleToggleAll}
                />
                <span className="ml-tabular">Select all ({selectableItems.length})</span>
              </label>

              <span className="ml-pill ml-pill--neutral">
                Step 1: Preview · Confirm chips after saving
              </span>
            </div>

            <div className="d-flex flex-column gap-3">
              {items.map((item) => (
                <SuggestionRow
                  key={item.question_id}
                  item={item}
                  checked={selectedIds.has(item.question_id)}
                  onToggle={handleToggleRow}
                  disabled={isSaving}
                />
              ))}
            </div>
          </div>
        ) : null}
      </Offcanvas.Body>

      <div className="ml-suggest-drawer__footer">
        {saveErrorMessage ? (
          <div className="alert alert-danger small py-2 px-3 mb-2" role="alert">
            <i className="bi bi-exclamation-circle me-2" aria-hidden="true" />
            {saveErrorMessage}
          </div>
        ) : null}

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 w-100">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm px-3 d-inline-flex align-items-center gap-2 ml-tabular"
            disabled={!canRunBatchSave}
            onClick={() =>
              handleSaveBatch('threshold', {
                save: true,
                min_confidence: minConfidence,
              })
            }
          >
            {isSaving && savingMode === 'threshold' ? (
              <>
                <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                <span>Saving…</span>
              </>
            ) : (
              <span>Save all above {thresholdLabel}</span>
            )}
          </button>

          <button
            type="button"
            className="btn ml-btn-gradient btn-sm px-3 d-inline-flex align-items-center gap-2 ml-tabular"
            disabled={!canRunBatchSave || selectedCount === 0}
            onClick={() =>
              handleSaveBatch('selected', {
                question_ids: selectedQuestionIds.slice(0, 200),
                save: true,
              })
            }
          >
            {isSaving && savingMode === 'selected' ? (
              <>
                <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                <span>Saving…</span>
              </>
            ) : (
              <>
                <span>Save Selected ({selectedCount})</span>
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </Offcanvas>
  );
}

export default SuggestTopicsDrawer;
