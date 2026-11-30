import { TopicClassifierPanel } from '../components/TopicClassifierPanel';
import { DifficultyModelPanel } from '../components/DifficultyModelPanel';

/**
 * Course AI Models Console (?view=models inside Topic Insights).
 */
export function AiModelsView({ courseId }) {
  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
        <div>
          <div className="ml-eyebrow mb-1">Academic Machine Learning</div>
          <h2 className="h4 fw-bold text-dark mb-1">Course ML Models</h2>
          <p className="small text-secondary mb-0">
            Train course-specific models on your reviewed data. Predictions are suggestions to guide
            study, never exam guarantees.
          </p>
        </div>

        <span className="ml-sandbox-badge">
          <i className="bi bi-shield-check text-primary" aria-hidden="true" />
          <span>Self-Supervised Sandbox</span>
        </span>
      </div>

      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-lg-6 d-flex">
          <TopicClassifierPanel courseId={courseId} />
        </div>

        <div className="col-12 col-lg-6 d-flex">
          <DifficultyModelPanel courseId={courseId} />
        </div>
      </div>
    </div>
  );
}

export default AiModelsView;
