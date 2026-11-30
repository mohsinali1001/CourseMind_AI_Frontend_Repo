import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/shared/ErrorState';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { getRequestId } from '@/utils/getErrorMessage';
import { useDifficultyStatus } from '../hooks/useDifficultyStatus';
import { useTrainDifficulty } from '../hooks/useTrainDifficulty';
import { ModelStatusCard } from './ModelStatusCard';
import { MetricsPanel } from './MetricsPanel';
import { DataReadinessCard } from './DataReadinessCard';
import { AlgorithmComparisonTable } from './AlgorithmComparisonTable';
import { ModelHistoryList } from './ModelHistoryList';
import { TrainModelDialog } from './TrainModelDialog';

function buildDatasetSummary(trainingData) {
  if (!trainingData || typeof trainingData !== 'object') return null;

  const parts = [];
  if (typeof trainingData.questions === 'number') {
    parts.push(`${trainingData.questions} questions`);
  }
  const labelledTotal =
    (typeof trainingData.gemini_labels === 'number' ? trainingData.gemini_labels : 0) +
    (typeof trainingData.observed_labels === 'number' ? trainingData.observed_labels : 0);
  if (
    typeof trainingData.gemini_labels === 'number' ||
    typeof trainingData.observed_labels === 'number'
  ) {
    parts.push(`${labelledTotal} labelled`);
  }
  if (Array.isArray(trainingData.levels_ready)) {
    parts.push(`${trainingData.levels_ready.length} levels ready`);
  }
  return parts.length > 0 ? parts.join(' · ') : null;
}

/**
 * Difficulty Predictor console card for the course AI Models view.
 */
export function DifficultyModelPanel({ courseId }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const { data, isLoading, isError, error, refetch } = useDifficultyStatus(courseId);
  const {
    mutateAsync: trainModel,
    isPending,
    errorMessage: trainErrorMessage,
    reset: resetTrainMutation,
  } = useTrainDifficulty(courseId);

  if (isLoading) {
    return (
      <div className="ml-console-card" aria-busy="true" aria-label="Loading Difficulty Predictor">
        <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
          <div className="flex-grow-1">
            <div className="cm-skeleton mb-2" style={{ width: '46%', height: '1.35rem' }} />
            <div className="cm-skeleton" style={{ width: '78%', height: '0.9rem' }} />
          </div>
          <div className="cm-skeleton" style={{ width: '7.5rem', height: '2.25rem' }} />
        </div>
        <div className="cm-skeleton mb-3" style={{ width: '100%', height: '6.25rem' }} />
        <div className="ml-metrics-grid mb-3">
          <div className="cm-skeleton" style={{ width: '100%', height: '4.5rem' }} />
          <div className="cm-skeleton" style={{ width: '100%', height: '4.5rem' }} />
        </div>
        <div className="cm-skeleton" style={{ width: '100%', height: '5.5rem' }} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="ml-console-card">
        <ErrorState
          title="Could not load Difficulty Predictor"
          message={getAiErrorMessage(error, 'Unable to load Difficulty Predictor status.')}
          onRetry={refetch}
          requestId={getRequestId(error)}
        />
      </div>
    );
  }

  const canTrain = Boolean(data?.can_train);
  const activeModel = data?.active_model ?? null;
  const comparison = activeModel?.comparison ?? data?.comparison ?? [];
  const history = data?.history ?? [];
  const datasetSummary = buildDatasetSummary(data?.training_data);

  const handleOpenDialog = () => {
    resetTrainMutation();
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (isPending) return;
    setIsDialogOpen(false);
  };

  const handleSubmitTrain = async (payload) => {
    try {
      await trainModel({ force: Boolean(payload?.force) });
      if (isMountedRef.current) {
        setIsDialogOpen(false);
      }
    } catch {
      // Mutation hook shows error toast and populates trainErrorMessage inside the dialog.
    }
  };

  return (
    <section
      className="ml-console-card h-100 d-flex flex-column gap-3"
      aria-label="Difficulty Predictor"
    >
      <div className="ml-console-card__header">
        <div className="flex-grow-1 min-w-0">
          <h2 className="h5 fw-bold text-dark mb-1">Difficulty Predictor</h2>
          <p className="small text-secondary mb-0">
            Estimates Easy, Medium, or Hard labels on past-paper questions (model estimates only,
            never lecturer-assigned grades).
          </p>
        </div>

        <span
          className="flex-shrink-0"
          title={!canTrain ? data?.message || 'More labelled questions needed to train' : undefined}
        >
          <button
            type="button"
            className="btn ml-btn-gradient btn-sm px-3 py-2 d-inline-flex align-items-center gap-2 text-nowrap"
            disabled={!canTrain || isPending}
            onClick={handleOpenDialog}
          >
            <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
            <span>Train Model</span>
          </button>
        </span>
      </div>

      <ModelStatusCard
        activeModel={activeModel}
        usingFallback={Boolean(data?.using_fallback)}
        modelLabel="Difficulty Predictor"
      />

      <MetricsPanel metrics={activeModel?.metrics} />

      <DataReadinessCard
        trainingData={data?.training_data}
        canTrain={canTrain}
        message={data?.message}
      />

      <AlgorithmComparisonTable
        comparison={comparison}
        activeAlgorithm={activeModel?.algorithm}
      />

      <ModelHistoryList history={history} />

      {!canTrain && courseId ? (
        <div className="border-top pt-3 mt-auto d-flex flex-wrap align-items-center justify-content-between gap-2 small">
          <span className="text-secondary d-inline-flex align-items-center gap-2">
            <i className="bi bi-journal-text" aria-hidden="true" />
            <span>Label or review past-paper questions to unlock difficulty training.</span>
          </span>
          <Link
            to={coursePath(courseId, COURSE_TAB.PAST_PAPERS)}
            className="fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
          >
            <span>Past Papers</span>
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      <TrainModelDialog
        show={isDialogOpen}
        onClose={handleCloseDialog}
        title="Train Difficulty Predictor"
        description="Training evaluates candidate difficulty classifiers on your labelled past-paper questions and activates the highest-scoring model. Training runs in the background and may take up to 60 seconds."
        showIncludeAiLinks={false}
        datasetSummary={datasetSummary}
        isPending={isPending}
        errorMessage={trainErrorMessage}
        onSubmit={handleSubmitTrain}
      />
    </section>
  );
}

export default DifficultyModelPanel;
