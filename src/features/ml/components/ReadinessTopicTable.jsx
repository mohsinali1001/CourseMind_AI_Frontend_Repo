import { useState } from 'react';
import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { ReadinessBandBadge } from './ReadinessBandBadge';
import { TrendLabel } from './TrendLabel';

const BAND_RANK = Object.freeze({
  high: 3,
  strong: 3,
  medium: 2,
  developing: 2,
  low: 1,
  weak: 1,
});

const TREND_RANK = Object.freeze({
  improving: 3,
  flat: 2,
  not_enough_data: 1,
  declining: 0,
});

function toDisplayPercent(readiness) {
  if (typeof readiness !== 'number' || !Number.isFinite(readiness)) return null;
  const pct = readiness >= 0 && readiness <= 1 ? readiness * 100 : readiness;
  return Math.min(100, Math.max(0, Math.round(pct)));
}

function getProgressTone(band) {
  const key = String(band || '').toLowerCase();
  if (key === 'high' || key === 'strong') return 'strong';
  if (key === 'medium' || key === 'developing') return 'developing';
  return 'weak';
}

function sortAssessedTopics(items, sortField, sortDir) {
  const dir = sortDir === 'desc' ? -1 : 1;
  return [...items].sort((a, b) => {
    if (sortField === 'topic_title') {
      return String(a.topic_title || '').localeCompare(String(b.topic_title || '')) * dir;
    }
    if (sortField === 'band') {
      const aRank = BAND_RANK[String(a.band || '').toLowerCase()] ?? 0;
      const bRank = BAND_RANK[String(b.band || '').toLowerCase()] ?? 0;
      return (aRank - bRank) * dir;
    }
    if (sortField === 'trend') {
      const aKey = typeof a.trend === 'object' ? a.trend?.label : a.trend;
      const bKey = typeof b.trend === 'object' ? b.trend?.label : b.trend;
      return ((TREND_RANK[aKey] ?? 0) - (TREND_RANK[bKey] ?? 0)) * dir;
    }
    return ((a.readiness ?? 0) - (b.readiness ?? 0)) * dir;
  });
}

function buildTopicPaths(courseId, topicId) {
  const encodedTopic = encodeURIComponent(topicId);
  return {
    syllabusUrl: `${coursePath(courseId, COURSE_TAB.SYLLABUS)}?topic=${encodedTopic}`,
    practiceUrl: `${coursePath(courseId, COURSE_TAB.PRACTICE)}?mode=generated&topic=${encodedTopic}`,
  };
}

const HIGHLIGHT_ROW_STYLE = Object.freeze({
  backgroundColor: '#EFF6FF',
  boxShadow: 'inset 3px 0 0 #0077FE',
});

/**
 * Displays assessed topics (sortable desktop table + mobile cards) and
 * a separate Not Yet Assessed section below.
 */
export function ReadinessTopicTable({ courseId, topics = [], highlightedTopicId = '' }) {
  const [sortField, setSortField] = useState('readiness');
  const [sortDir, setSortDir] = useState('asc');

  const safeTopics = Array.isArray(topics) ? topics : [];
  const assessedTopics = safeTopics.filter(
    (item) =>
      item.readiness !== null &&
      item.readiness !== undefined &&
      item.status !== 'not_assessed'
  );
  const unassessedTopics = safeTopics.filter(
    (item) =>
      item.readiness === null ||
      item.readiness === undefined ||
      item.status === 'not_assessed'
  );

  const sortedAssessed = sortAssessedTopics(assessedTopics, sortField, sortDir);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortField(field);
    setSortDir(field === 'topic_title' ? 'asc' : 'desc');
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) {
      return <i className="bi bi-arrow-down-up opacity-50 ms-1" aria-hidden="true" />;
    }
    return (
      <i
        className={`bi ${sortDir === 'asc' ? 'bi-sort-up' : 'bi-sort-down'} text-primary ms-1`}
        aria-hidden="true"
      />
    );
  };

  return (
    <div className="d-flex flex-column gap-4">
      {sortedAssessed.length > 0 ? (
        <div className="ml-readiness-table-card">
          {/* Desktop Table (>= 992px) */}
          <div className="d-none d-lg-block table-responsive">
            <table className="ml-readiness-table">
              <thead>
                <tr>
                  <th scope="col">
                    <button
                      type="button"
                      className="ml-readiness-sort-btn"
                      onClick={() => handleSort('topic_title')}
                    >
                      <span>Topic</span>
                      {renderSortIcon('topic_title')}
                    </button>
                  </th>
                  <th scope="col">
                    <button
                      type="button"
                      className="ml-readiness-sort-btn"
                      onClick={() => handleSort('band')}
                    >
                      <span>Readiness Band</span>
                      {renderSortIcon('band')}
                    </button>
                  </th>
                  <th scope="col">
                    <button
                      type="button"
                      className="ml-readiness-sort-btn"
                      onClick={() => handleSort('readiness')}
                    >
                      <span>Readiness</span>
                      {renderSortIcon('readiness')}
                    </button>
                  </th>
                  <th scope="col">
                    <button
                      type="button"
                      className="ml-readiness-sort-btn"
                      onClick={() => handleSort('trend')}
                    >
                      <span>Trend</span>
                      {renderSortIcon('trend')}
                    </button>
                  </th>
                  <th scope="col" className="text-end">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedAssessed.map((item) => {
                  const pct = toDisplayPercent(item.readiness);
                  const pctLabel = pct !== null ? formatPercent(pct, { decimals: 0 }) : '—';
                  const barTone = getProgressTone(item.band);
                  const { syllabusUrl, practiceUrl } = buildTopicPaths(courseId, item.topic_id);
                  const isHighlighted = Boolean(
                    highlightedTopicId && String(item.topic_id) === String(highlightedTopicId)
                  );

                  return (
                    <tr
                      key={item.topic_id}
                      style={isHighlighted ? HIGHLIGHT_ROW_STYLE : undefined}
                      aria-current={isHighlighted ? 'true' : undefined}
                    >
                      <td>
                        <div className="fw-semibold text-dark">{item.topic_title}</div>
                        <div className="small text-secondary ml-tabular">
                          {item.attempts} practice {item.attempts === 1 ? 'attempt' : 'attempts'}
                          {item.status === 'few_attempts' ? ' · Early estimate' : ''}
                        </div>
                      </td>
                      <td>
                        <ReadinessBandBadge band={item.band} />
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <span className="fw-bold text-dark ml-tabular" style={{ minWidth: '2.5rem' }}>
                            {pctLabel}
                          </span>
                          <div className="ml-readiness-progress" aria-hidden="true">
                            <div
                              className={`ml-readiness-progress__fill ml-readiness-progress__fill--${barTone}`}
                              style={{ width: `${pct ?? 0}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td>
                        <TrendLabel trend={item.trend} />
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex align-items-center gap-3 small">
                          <Link
                            to={syllabusUrl}
                            className="text-secondary text-decoration-none fw-medium"
                          >
                            Syllabus
                          </Link>
                          <Link
                            to={practiceUrl}
                            className="fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
                          >
                            <span>Practise</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards (< 992px) */}
          <div className="d-lg-none p-3 d-flex flex-column gap-3">
            {sortedAssessed.map((item) => {
              const pct = toDisplayPercent(item.readiness);
              const pctLabel = pct !== null ? formatPercent(pct, { decimals: 0 }) : '—';
              const barTone = getProgressTone(item.band);
              const { syllabusUrl, practiceUrl } = buildTopicPaths(courseId, item.topic_id);
              const isHighlighted = Boolean(
                highlightedTopicId && String(item.topic_id) === String(highlightedTopicId)
              );

              return (
                <article
                  key={item.topic_id}
                  className="ml-readiness-mobile-card"
                  style={isHighlighted ? HIGHLIGHT_ROW_STYLE : undefined}
                  aria-current={isHighlighted ? 'true' : undefined}
                >
                  <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                    <div>
                      <div className="fw-semibold text-dark">{item.topic_title}</div>
                      <div className="small text-secondary ml-tabular">
                        {item.attempts} practice {item.attempts === 1 ? 'attempt' : 'attempts'}
                      </div>
                    </div>
                    <ReadinessBandBadge band={item.band} />
                  </div>

                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 my-2">
                    <div className="d-flex align-items-center gap-2">
                      <span className="fw-bold text-dark ml-tabular">{pctLabel}</span>
                      <div className="ml-readiness-progress" aria-hidden="true">
                        <div
                          className={`ml-readiness-progress__fill ml-readiness-progress__fill--${barTone}`}
                          style={{ width: `${pct ?? 0}%` }}
                        />
                      </div>
                    </div>

                    <TrendLabel trend={item.trend} />
                  </div>

                  <div className="d-flex align-items-center justify-content-between pt-2 border-top small">
                    <Link
                      to={syllabusUrl}
                      className="text-secondary text-decoration-none fw-medium"
                    >
                      Open in Syllabus
                    </Link>
                    <Link
                      to={practiceUrl}
                      className="fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
                    >
                      <span>Practise</span>
                      <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Separate Not Yet Assessed Section */}
      {unassessedTopics.length > 0 ? (
        <section className="ml-console-card" aria-label="Not Yet Assessed Topics">
          <div className="mb-3">
            <h3 className="h5 fw-bold text-dark mb-1 ml-tabular">
              Not Yet Assessed ({unassessedTopics.length}{' '}
              {unassessedTopics.length === 1 ? 'topic' : 'topics'})
            </h3>
            <p className="small text-secondary mb-0">
              Complete a practice session on these topics to generate a readiness estimate.
            </p>
          </div>

          <div className="ml-unassessed-list">
            {unassessedTopics.map((item) => {
              const { practiceUrl } = buildTopicPaths(courseId, item.topic_id);
              const isHighlighted = Boolean(
                highlightedTopicId && String(item.topic_id) === String(highlightedTopicId)
              );
              return (
                <div
                  key={item.topic_id}
                  className="ml-unassessed-item"
                  style={isHighlighted ? HIGHLIGHT_ROW_STYLE : undefined}
                  aria-current={isHighlighted ? 'true' : undefined}
                >
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <span className="fw-semibold text-dark">{item.topic_title}</span>
                    <ReadinessBandBadge band={null} />
                    <span className="small text-secondary ml-tabular">
                      0 practice attempts recorded
                    </span>
                  </div>

                  <Link
                    to={practiceUrl}
                    className="btn btn-outline-primary btn-sm px-3 d-inline-flex align-items-center gap-1 flex-shrink-0"
                  >
                    <span>Practise this topic</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default ReadinessTopicTable;
