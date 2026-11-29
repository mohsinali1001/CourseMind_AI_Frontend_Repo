import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { formatPercent } from '@/utils/formatPercent';
import { useReadiness } from '../hooks/useReadiness';
import { ReadinessBandBadge } from './ReadinessBandBadge';

function formatReadinessPercent(readiness) {
  if (typeof readiness !== 'number' || !Number.isFinite(readiness)) return '—';
  const scaled = readiness >= 0 && readiness <= 1 ? readiness * 100 : readiness;
  return formatPercent(Math.round(scaled), { decimals: 0, fallback: '—' });
}

/**
 * Compact Course Overview readiness summary widget wired to GET /ml/readiness.
 */
export function ReadinessOverviewCard({ courseId }) {
  const { data, isLoading, isError, error, refetch } = useReadiness(courseId, {
    difficulty: 'medium',
  });

  const insightsReadinessUrl = courseId
    ? `${coursePath(courseId, COURSE_TAB.INSIGHTS)}?view=readiness`
    : '#';
  const practiceUrl = courseId ? coursePath(courseId, COURSE_TAB.PRACTICE) : '#';

  const cardHeader = (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
      <div className="d-flex align-items-center gap-2">
        <span className="ml-overview-card__icon" aria-hidden="true">
          <i className="bi bi-speedometer2" />
        </span>
        <h2 className="h6 fw-bold text-dark mb-0">Exam Readiness Overview</h2>
      </div>

      {courseId ? (
        <Link
          to={insightsReadinessUrl}
          className="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
        >
          <span>Open Insights</span>
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );

  if (isLoading) {
    return (
      <section className="ml-overview-card" aria-busy="true" aria-label="Loading Exam Readiness Overview">
        {cardHeader}
        <div className="cm-skeleton mt-3 mb-2" style={{ width: '58%', height: '0.9rem' }} />
        <div className="cm-skeleton mb-3" style={{ width: '100%', height: '0.5rem' }} />
        <div className="cm-skeleton mb-3" style={{ width: '100%', height: '3rem' }} />
        <div className="cm-skeleton" style={{ width: '100%', height: '2.5rem' }} />
      </section>
    );
  }

  if (isError) {
    return (
      <section className="ml-overview-card" aria-label="Exam Readiness Overview">
        {cardHeader}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 mt-3 rounded-3 border bg-light-subtle">
          <div className="small text-secondary d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-triangle text-danger" aria-hidden="true" />
            <span>{getAiErrorMessage(error, 'Could not load readiness overview.')}</span>
          </div>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm px-3"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  const topics = Array.isArray(data?.topics) ? data.topics : [];
  const summary = data?.summary ?? {};
  const totalTopics = typeof summary.topics === 'number' ? summary.topics : topics.length;
  const assessed = typeof summary.assessed === 'number' ? summary.assessed : 0;
  const notAssessed =
    typeof summary.not_assessed === 'number'
      ? summary.not_assessed
      : Math.max(0, totalTopics - assessed);

  if (topics.length === 0 || assessed === 0) {
    return (
      <section className="ml-overview-card d-flex flex-column gap-3" aria-label="Exam Readiness Overview">
        {cardHeader}
        <p className="small text-secondary mb-0">
          Complete a graded practice session in this course to generate per-topic readiness
          estimates.
        </p>
        <p className="small text-secondary mb-0" style={{ fontSize: '0.78125rem' }}>
          Readiness is an estimate from your past answers. It does not predict exam results.
        </p>
        <Link
          to={practiceUrl}
          className="btn ml-btn-gradient btn-sm w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2"
        >
          <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
          <span>Start Practice</span>
        </Link>
      </section>
    );
  }

  const byBand = summary.by_band && typeof summary.by_band === 'object' ? summary.by_band : {};
  const highCount = byBand.high ?? byBand.strong ?? 0;
  const mediumCount = byBand.medium ?? byBand.developing ?? 0;
  const lowCount = byBand.low ?? byBand.weak ?? 0;
  const denominator = totalTopics > 0 ? totalTopics : highCount + mediumCount + lowCount + notAssessed;

  const highPct = denominator > 0 ? (highCount / denominator) * 100 : 0;
  const mediumPct = denominator > 0 ? (mediumCount / denominator) * 100 : 0;
  const lowPct = denominator > 0 ? (lowCount / denominator) * 100 : 0;

  const weakestTop3 = Array.isArray(data?.weakest) ? data.weakest.slice(0, 3) : [];
  const primaryCtaUrl =
    weakestTop3.length > 0 && weakestTop3[0]?.topic_id
      ? `${practiceUrl}?mode=generated&topic=${encodeURIComponent(weakestTop3[0].topic_id)}`
      : practiceUrl;

  return (
    <section className="ml-overview-card d-flex flex-column gap-3" aria-label="Exam Readiness Overview">
      {cardHeader}

      <div>
        <p className="small text-secondary mb-2 ml-tabular">
          Based on <strong className="text-dark">{assessed}</strong> assessed{' '}
          {assessed === 1 ? 'topic' : 'topics'} •{' '}
          <strong className="text-dark">{notAssessed}</strong> not yet assessed
        </p>

        {/* Multi-segment Band Distribution Bar */}
        <div
          className="ml-overview-band-bar"
          role="img"
          aria-label={`Band distribution: ${highCount} High, ${mediumCount} Moderate, ${lowCount} Low, ${notAssessed} Unassessed`}
        >
          {highPct > 0 ? (
            <div
              className="ml-overview-band-bar__seg ml-overview-band-bar__seg--high"
              style={{ width: `${highPct}%` }}
              title={`High: ${highCount}`}
            />
          ) : null}
          {mediumPct > 0 ? (
            <div
              className="ml-overview-band-bar__seg ml-overview-band-bar__seg--medium"
              style={{ width: `${mediumPct}%` }}
              title={`Moderate: ${mediumCount}`}
            />
          ) : null}
          {lowPct > 0 ? (
            <div
              className="ml-overview-band-bar__seg ml-overview-band-bar__seg--low"
              style={{ width: `${lowPct}%` }}
              title={`Low: ${lowCount}`}
            />
          ) : null}
        </div>

        {/* 4-Item Legend */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-2 small text-secondary ml-tabular">
          <span className="d-inline-flex align-items-center gap-1.5">
            <span className="ml-overview-dot ml-overview-dot--high" aria-hidden="true" />
            <span>{highCount} High</span>
          </span>
          <span className="d-inline-flex align-items-center gap-1.5">
            <span className="ml-overview-dot ml-overview-dot--medium" aria-hidden="true" />
            <span>{mediumCount} Moderate</span>
          </span>
          <span className="d-inline-flex align-items-center gap-1.5">
            <span className="ml-overview-dot ml-overview-dot--low" aria-hidden="true" />
            <span>{lowCount} Low</span>
          </span>
          <span className="d-inline-flex align-items-center gap-1.5">
            <span className="ml-overview-dot ml-overview-dot--unassessed" aria-hidden="true" />
            <span>{notAssessed} Unassessed</span>
          </span>
        </div>
      </div>

      {/* Up to 3 Weakest Topics */}
      {weakestTop3.length > 0 ? (
        <div className="d-flex flex-column gap-2">
          {weakestTop3.map((item) => {
            const topicPracticeUrl = item.topic_id
              ? `${practiceUrl}?mode=generated&topic=${encodeURIComponent(item.topic_id)}`
              : practiceUrl;

            return (
              <div key={item.topic_id || item.topic_title} className="ml-weak-topic-row">
                <div className="d-flex align-items-center gap-2 min-w-0">
                  <i
                    className="bi bi-exclamation-triangle text-danger flex-shrink-0"
                    aria-hidden="true"
                  />
                  <span className="small fw-semibold text-dark text-truncate">
                    {item.topic_title}
                  </span>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2 flex-shrink-0">
                  <span className="small fw-bold text-dark ml-tabular">
                    {formatReadinessPercent(item.readiness)}
                  </span>
                  <ReadinessBandBadge band={item.band} />
                  <Link
                    to={topicPracticeUrl}
                    className="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
                  >
                    <span>Practise</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      <p className="small text-secondary mb-0" style={{ fontSize: '0.78125rem' }}>
        Readiness is an estimate from your past answers. It does not predict exam results.
      </p>

      <Link
        to={primaryCtaUrl}
        className="btn ml-btn-gradient btn-sm w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2"
      >
        <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
        <span>{weakestTop3.length > 0 ? 'Start Targeted Practice' : 'Start Practice'}</span>
      </Link>
    </section>
  );
}

export default ReadinessOverviewCard;
