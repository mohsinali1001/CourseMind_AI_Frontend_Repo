import { Link } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { getRequestId } from '@/utils/getErrorMessage';
import { useLearningPatterns } from '../hooks/useLearningPatterns';
import { PatternGroupList } from '../components/PatternGroupList';

/**
 * Learning Patterns view (?view=patterns inside Topic Insights).
 */
export function PatternsView({ courseId }) {
  const { data, isLoading, isError, error, refetch } = useLearningPatterns(courseId);

  const topics = Array.isArray(data?.topics) ? data.topics : [];
  const isTrainedModel =
    Boolean(data?.model_used) &&
    data.model_used !== 'fallback_rules' &&
    data?.model_version != null;

  const syllabusUrl = courseId ? coursePath(courseId, COURSE_TAB.SYLLABUS) : '#';
  const practiceUrl = courseId ? coursePath(courseId, COURSE_TAB.PRACTICE) : '#';

  const headerBlock = (
    <div>
      <h2 className="h4 fw-bold text-dark mb-1">Learning Patterns</h2>
      <p className="small text-secondary mb-0">
        Plain-language study insights based on your practice accuracy, recency, and repeated
        mistakes.
      </p>
    </div>
  );

  if (isLoading) {
    return (
      <div className="d-flex flex-column gap-4" aria-busy="true" aria-label="Loading Learning Patterns">
        {headerBlock}
        <div className="cm-skeleton" style={{ width: '100%', height: '3.75rem' }} />
        <div className="row g-4">
          {[1, 2, 3, 4].map((slot) => (
            <div key={slot} className="col-12 col-md-6">
              <div className="ml-pattern-card">
                <div className="cm-skeleton mb-2" style={{ width: '52%', height: '1.25rem' }} />
                <div className="cm-skeleton mb-3" style={{ width: '90%', height: '1rem' }} />
                <div className="cm-skeleton mb-3" style={{ width: '100%', height: '3.75rem' }} />
                <div className="cm-skeleton" style={{ width: '40%', height: '2rem' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="d-flex flex-column gap-4">
        {headerBlock}
        <div className="ml-console-card">
          <ErrorState
            title="Could not load learning patterns"
            message={getAiErrorMessage(error, 'Unable to load learning pattern analysis.')}
            onRetry={refetch}
            requestId={getRequestId(error)}
          />
        </div>
      </div>
    );
  }

  if (topics.length === 0) {
    return (
      <div className="d-flex flex-column gap-4">
        {headerBlock}
        <EmptyState
          icon="bi-bezier2"
          iconVariant="primary"
          title="No learning patterns available yet"
          description="Add syllabus topics and complete graded practice attempts in this course to surface topic study patterns."
          action={
            <div className="d-flex flex-wrap align-items-center justify-content-center gap-2">
              <Link to={syllabusUrl} className="btn btn-outline-secondary btn-sm px-3">
                Go to Syllabus
              </Link>
              <Link to={practiceUrl} className="btn btn-primary btn-sm px-3">
                Start Practice
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      {headerBlock}

      <div className="ml-patterns-provenance">
        <span className="ml-overview-card__icon" aria-hidden="true">
          <i className={`bi ${isTrainedModel ? 'bi-diagram-3' : 'bi-sliders'}`} />
        </span>
        <div className="small text-secondary flex-grow-1">
          {isTrainedModel ? (
            <>
              Grouped by the trained global clustering model{' '}
              <strong className="text-primary">
                ({data.algorithm_label || 'K-Means'} • v{data.model_version})
              </strong>
              .
            </>
          ) : (
            <span>
              Grouped using deterministic study-pattern rules (no global clustering model trained
              yet).
            </span>
          )}
        </div>
      </div>

      <PatternGroupList courseId={courseId} topics={topics} />
    </div>
  );
}

export default PatternsView;
