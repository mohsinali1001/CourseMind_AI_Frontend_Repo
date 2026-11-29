import { useEffect, useRef, useState } from 'react';
import ErrorState from '@/components/shared/ErrorState';
import { AlgorithmComparisonTable } from '@/features/ml/components/AlgorithmComparisonTable';
import { DataReadinessCard } from '@/features/ml/components/DataReadinessCard';
import { MetricsPanel } from '@/features/ml/components/MetricsPanel';
import { ModelHistoryList } from '@/features/ml/components/ModelHistoryList';
import { ModelStatusCard } from '@/features/ml/components/ModelStatusCard';
import { TrainModelDialog } from '@/features/ml/components/TrainModelDialog';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { getRequestId } from '@/utils/getErrorMessage';
import { useTrainGlobalModel } from '../hooks/useTrainGlobalModel';

function buildDatasetSummary(trainingData) {
    if (!trainingData || typeof trainingData !== 'object') return null;

    const parts = [];
    if (typeof trainingData.training_examples === 'number') {
        parts.push(`${trainingData.training_examples.toLocaleString()} training examples`);
    }
    if (typeof trainingData.assessed_topic_histories === 'number') {
        parts.push(`${trainingData.assessed_topic_histories.toLocaleString()} assessed topic histories`);
    }
    if (typeof trainingData.attempts === 'number') {
        parts.push(`${trainingData.attempts.toLocaleString()} attempts`);
    }
    if (typeof trainingData.students === 'number') {
        parts.push(`${trainingData.students.toLocaleString()} students`);
    }
    return parts.length > 0 ? parts.join(' · ') : null;
}

/**
 * Self-contained admin global ML model panel reusing the shared ML status,
 * metrics, readiness, algorithm comparison, version history, and retrain dialog cards.
 */
export function GlobalModelPanel({ modelType, title, description, statusQuery }) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const { data, isLoading, isError, error, refetch } = statusQuery;
    const {
        mutateAsync: trainModel,
        isPending,
        errorMessage: trainErrorMessage,
        reset: resetTrainMutation,
    } = useTrainGlobalModel(modelType);

    if (isLoading) {
        return (
            <div className="ml-console-card" aria-busy="true" aria-label={`Loading ${title}`}>
                <div className="d-flex justify-content-between align-items-start gap-3 mb-4">
                    <div className="flex-grow-1">
                        <div className="cm-skeleton mb-2" style={{ width: '48%', height: '1.35rem' }} />
                        <div className="cm-skeleton" style={{ width: '78%', height: '0.9rem' }} />
                    </div>
                    <div className="cm-skeleton" style={{ width: '8rem', height: '2.25rem' }} />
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
                    title={`Could not load ${title}`}
                    message={getAiErrorMessage(error, `Unable to load ${title} status.`)}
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

    const isPerformance = modelType === 'performance';
    const disabledMessage =
        data?.message ||
        (isPerformance
            ? 'More pooled anonymised attempts are needed to train.'
            : 'More pooled assessed topic histories are needed to train.');
    const dialogTitle = isPerformance
        ? 'Retrain Pooled Performance Model'
        : 'Retrain Learning-Pattern Model';
    const dialogDescription = isPerformance
        ? 'Evaluates candidate models across pooled, anonymised student answers and activates the highest-scoring model for all courses. Training may take up to 60 seconds.'
        : 'Fits a global clustering model on anonymised multi-session topic trajectories across all student courses. Training may take up to 60 seconds.';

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
            // Mutation hook handles toast feedback and exposes trainErrorMessage inside the dialog.
        }
    };

    return (
        <section className="ml-console-card d-flex flex-column gap-3" aria-label={title}>
            <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
                <div className="min-w-0">
                    <h2 className="h5 fw-bold text-dark mb-1">{title}</h2>
                    <p className="small text-secondary mb-0">{description}</p>
                </div>

                <span title={!canTrain ? disabledMessage : undefined}>
                    <button
                        type="button"
                        className="btn ml-btn-gradient btn-sm px-3 py-2 d-inline-flex align-items-center gap-2"
                        disabled={!canTrain || isPending}
                        onClick={handleOpenDialog}
                    >
                        <i className="bi bi-arrow-repeat" aria-hidden="true" />
                        <span>Retrain Model</span>
                    </button>
                </span>
            </div>

            {!canTrain && disabledMessage ? (
                <div className="small text-secondary d-flex align-items-center gap-2">
                    <i className="bi bi-lock" aria-hidden="true" />
                    <span>{disabledMessage}</span>
                </div>
            ) : null}

            <ModelStatusCard
                activeModel={activeModel}
                usingFallback={Boolean(data?.using_fallback)}
                modelLabel={title}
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

            <TrainModelDialog
                show={isDialogOpen}
                onClose={handleCloseDialog}
                title={dialogTitle}
                description={dialogDescription}
                showIncludeAiLinks={false}
                datasetSummary={datasetSummary}
                isPending={isPending}
                errorMessage={trainErrorMessage}
                onSubmit={handleSubmitTrain}
            />
        </section>
    );
}

export default GlobalModelPanel;
