import PageHeader from '@/components/shared/PageHeader';
import { ROUTES } from '@/constants/routes';
import { usePatternsStatus } from '@/features/ml/hooks/usePatternsStatus';
import { usePerformanceStatus } from '@/features/ml/hooks/usePerformanceStatus';
import { GlobalModelPanel } from '../components/GlobalModelPanel';

/**
 * AdminModelsPage - Platform-wide ML console at /admin/models allowing administrators
 * to inspect dataset readiness and retrain the pooled global models.
 */
export default function AdminModelsPage() {
    const performanceQuery = usePerformanceStatus();
    const patternsQuery = usePatternsStatus();

    return (
        <div className="admin-models-page">
            <PageHeader
                title="Global ML Models"
                description="Monitor and retrain platform-wide models shared across all student courses."
                breadcrumbs={[
                    { label: 'Admin Console', to: ROUTES.ADMIN },
                    { label: 'Global ML Models' },
                ]}
            />

            <div className="admin-models-governance-card" role="note" aria-label="Privacy and data governance">
                <span className="admin-models-governance-card__icon" aria-hidden="true">
                    <i className="bi bi-shield-check" />
                </span>
                <p className="admin-models-governance-card__text mb-0">
                    <strong>Shared across all students:</strong> Training runs on pooled, anonymised answer
                    records with all personal identifiers stripped.
                </p>
            </div>

            <div className="row g-4 align-items-start">
                <div className="col-12 col-xl-6">
                    <GlobalModelPanel
                        modelType="performance"
                        title="Pooled Performance Model"
                        description="Powers per-topic readiness estimates across difficulty levels."
                        statusQuery={performanceQuery}
                    />
                </div>
                <div className="col-12 col-xl-6">
                    <GlobalModelPanel
                        modelType="patterns"
                        title="Learning-Pattern Model"
                        description="Clusters topic practice trajectories into plain-language study patterns."
                        statusQuery={patternsQuery}
                    />
                </div>
            </div>
        </div>
    );
}
