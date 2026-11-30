import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/shared/ErrorState';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { getRequestId } from '@/utils/getErrorMessage';
import { useMlStatus } from '../hooks/useMlStatus';
import { useTrainTopicClassifier } from '../hooks/useTrainTopicClassifier';
import { ModelStatusCard } from './ModelStatusCard';
import { MetricsPanel } from './MetricsPanel';
import { DataReadinessCard } from './DataReadinessCard';
import { AlgorithmComparisonTable } from './AlgorithmComparisonTable';
import { ModelHistoryList } from './ModelHistoryList';
import { TrainModelDialog } from './TrainModelDialog';

function buildDatasetSummary(trainingData) {
  if (!trainingData || typeof trainingData !== 'object') return null;

  const parts = [];
  if (typeof trainingData.labelled_questions === 'number') {
    parts.push(`${trainingData.labelled_questions} labelled questions`);
  } else if (typeof trainingData.total_samples === 'number') {
    parts.push(`${trainingData.total_samples} total samples`);
  }
  if (typeof trainingData.topics_ready === 'number') {
    parts.push(`${trainingData.topics_ready} ready topics`);
  }
  return parts.length > 0 ? parts.join(' · ') : null;
}

/**
 * Self-contained Topic Classifier console card for the course AI Models view.
 */
export function TopicClassifierPanel({ courseId }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const { data, isLoading, isError, error, refetch } = useMlStatus(courseId);
  const {
    mutateAsync: trainModel,
    isPending,
    errorMessage: trainErrorMessage,
    reset: resetTrainMutation,
  } = useTrainTopicClassifier(courseId);

  if (isLoading) {
    return (
      <div className="ml-console-card" aria-busy="true" aria-label="Loading Topic Classifier">
        <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
          <div className="flex-grow-1">
            <div className="cm-skeleton mb-2" style={{ width: '42%', height: '1.35rem' }} />
            <div className="cm-skeleton" style={{ width: '75%', height: '0.9rem' }} />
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
          title="Could not load Topic Classifier"
          message={getAiErrorMessage(error, 'Unable to load Topic Classifier status.')}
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
      await trainModel(payload);
      if (isMountedRef.current) {
        setIsDialogOpen(false);
      }
    } catch {
      // Mutation hook displays toast and exposes trainErrorMessage inside the dialog.
    }
  };

  return (
    <section className="ml-console-card h-100 d-flex flex-column gap-3" aria-label="Topic Classifier">
      <div className="ml-console-card__header">
        <div className="flex-grow-1 min-w-0">
          <h2 className="h5 fw-bold text-dark mb-1">Topic Classifier</h2>
          <p className="small text-secondary mb-0">
            Suggests syllabus topics for unmapped past-paper questions.
          </p>
        </div>

        <span
          className="flex-shrink-0"
          title={!canTrain ? data?.message || 'More labelled data needed to train' : undefined}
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
        modelLabel="Topic Classifier"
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
            <span>Map past-paper questions or link passages to unlock topic training.</span>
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
        title="Train Topic Classifier"
        description="Evaluates candidate text classifiers on your manually mapped past-paper questions and activates the highest-scoring model. Training runs in the background of your request and may take up to 60 seconds."
        showIncludeAiLinks
        datasetSummary={datasetSummary}
        isPending={isPending}
        errorMessage={trainErrorMessage}
        onSubmit={handleSubmitTrain}
      />
    </section>
  );
}

export default TopicClassifierPanel;
