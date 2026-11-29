import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { getRequestId } from '@/utils/getErrorMessage';
import { DIFFICULTY_OPTIONS } from '../constants';
import { useReadiness } from '../hooks/useReadiness';
import { ReadinessSummary } from '../components/ReadinessSummary';
import { ReadinessTopicTable } from '../components/ReadinessTopicTable';

/**
 * Student Topic Readiness view (?view=readiness inside Topic Insights).
 */
export function ReadinessView({ courseId }) {
  const [searchParams] = useSearchParams();
  const [difficulty, setDifficulty] = useState('medium');
  const highlightedTopicId = searchParams.get('topic') || '';
  const { data, isLoading, isError, error, refetch } = useReadiness(courseId, { difficulty });

  const topics = Array.isArray(data?.topics) ? data.topics : [];
  const summary = data?.summary ?? null;
  const isFallback = data?.model_used && data.model_used !== 'performance';
  const practiceUrl = courseId ? coursePath(courseId, COURSE_TAB.PRACTICE) : '#';

  const headerAndSelector = (
    <div className="d-flex flex-wrap align-items-end justify-content-between gap-3">
      <div>
        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
          <h2 className="h4 fw-bold text-dark mb-0">Topic Readiness</h2>
          {data?.model_used ? (
            <span className={`ml-pill ${isFallback ? 'ml-pill--fallback' : 'ml-pill--active'}`}>
              <span className="ml-pill__dot" aria-hidden="true" />
              {isFallback
                ? 'Fallback: Recent accuracy'
                : `Model: ${data.algorithm || data.model_used}${
                    data.model_version != null ? ` v${data.model_version}` : ''
                  }`}
            </span>
          ) : null}
        </div>

        <p className="small text-secondary mb-0">
          Readiness is an estimate from your past answers. It does not predict exam results.
        </p>
      </div>

      <div
        className="ml-difficulty-segmented"
        role="group"
        aria-label="Target question difficulty"
      >
        {DIFFICULTY_OPTIONS.map((opt) => {
          const isActive = difficulty === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={isActive}
              className={`ml-difficulty-segmented__btn ${isActive ? 'is-active' : ''}`}
              onClick={() => setDifficulty(opt.value)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="d-flex flex-column gap-4" aria-busy="true" aria-label="Loading Topic Readiness">
        {headerAndSelector}
        <div className="row g-3">
          {[1, 2, 3, 4].map((slot) => (
            <div key={slot} className="col-12 col-sm-6 col-lg-3">
              <div className="ml-readiness-tile">
                <div className="cm-skeleton mb-2" style={{ width: '60%', height: '0.75rem' }} />
                <div className="cm-skeleton mb-2" style={{ width: '48%', height: '1.75rem' }} />
                <div className="cm-skeleton" style={{ width: '72%', height: '0.75rem' }} />
              </div>
            </div>
          ))}
        </div>
        <div className="ml-console-card">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="cm-skeleton mb-3" style={{ width: '100%', height: '2.75rem' }} />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="d-flex flex-column gap-4">
        {headerAndSelector}
        <div className="ml-console-card">
          <ErrorState
            title="Could not load topic readiness"
            message={getAiErrorMessage(error, 'Unable to load topic readiness estimates.')}
            onRetry={refetch}
            requestId={getRequestId(error)}
          />
        </div>
      </div>
    );
  }

  const assessedCount =
    typeof summary?.assessed === 'number'
      ? summary.assessed
      : topics.filter((t) => t.readiness !== null && t.readiness !== undefined).length;

  if (topics.length === 0 || assessedCount === 0) {
    return (
      <div className="d-flex flex-column gap-4">
        {headerAndSelector}
        <EmptyState
          icon="bi-speedometer2"
          iconVariant="primary"
          title="No graded practice attempts yet"
          description="Complete a graded practice session in this course to generate per-topic readiness estimates."
          action={
            <Link
              to={practiceUrl}
              className="btn btn-primary btn-sm px-4 py-2 d-inline-flex align-items-center gap-2"
            >
              <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
              <span>Start Practice</span>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      {headerAndSelector}
      <ReadinessSummary summary={summary} />
      <ReadinessTopicTable
        courseId={courseId}
        topics={topics}
        highlightedTopicId={highlightedTopicId}
      />
    </div>
  );
}

export default ReadinessView;
