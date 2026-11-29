import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getLearningPatternMeta } from '../constants';

function formatRate(value) {
  if (value === null || value === undefined || value === '') return '—';
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  const scaled = num >= 0 && num <= 1 ? num * 100 : num;
  return formatPercent(Math.round(scaled), { decimals: 0, fallback: '—' });
}

function formatDaysSincePractice(days) {
  if (days === null || days === undefined || days === '') return '—';
  const num = Number(days);
  if (!Number.isFinite(num)) return '—';
  const rounded = Math.round(num);
  return rounded <= 0 ? 'Today' : `${rounded}d ago`;
}

function buildActionHref(courseId, topicId, target) {
  const encodedTopic = encodeURIComponent(topicId);
  if (target === 'syllabus') {
    return `${coursePath(courseId, COURSE_TAB.SYLLABUS)}?topic=${encodedTopic}`;
  }
  if (target === 'study-plan') {
    return coursePath(courseId, COURSE_TAB.STUDY_PLAN);
  }
  return `${coursePath(courseId, COURSE_TAB.PRACTICE)}?mode=generated&topic=${encodedTopic}`;
}

/**
 * Displays one topic learning-pattern card (either compact unassessed or full assessed metrics).
 */
export function PatternTopicCard({ courseId, topic }) {
  if (!topic) return null;

  const meta = getLearningPatternMeta(topic.pattern);
  const actionUrl = buildActionHref(courseId, topic.topic_id, meta.actionTarget);

  if (topic.pattern === 'not_yet_assessed') {
    return (
      <article className="ml-pattern-card ml-pattern-card--unassessed h-100">
        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 h-100">
          <div className="min-w-0">
            <div className="d-flex align-items-center gap-2 mb-1">
              <i className="bi bi-question-circle text-secondary" aria-hidden="true" />
              <h3 className="h6 fw-bold text-dark mb-0 text-truncate">{topic.topic_title}</h3>
            </div>
            <p className="small text-secondary mb-0">
              {topic.explanation || 'No graded practice attempts recorded yet.'}
            </p>
          </div>

          <Link
            to={actionUrl}
            className="small fw-semibold text-decoration-none d-inline-flex align-items-center gap-1 flex-shrink-0"
          >
            <span>{meta.actionLabel}</span>
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>
      </article>
    );
  }

  const accuracyValue = formatRate(topic.accuracy);
  const repeatMistakeValue = formatRate(topic.repeated_mistake_rate);
  const lastPractisedValue = formatDaysSincePractice(topic.days_since_practice);
  const isUrgent = topic.pattern === 'weak_and_not_improving';

  return (
    <article className="ml-pattern-card d-flex flex-column justify-content-between h-100">
      <div>
        <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
          <h3 className="h6 fw-bold text-dark mb-0">{topic.topic_title}</h3>
          <span className={`ml-pattern-pill ml-pattern-pill--${meta.tone}`}>
            {meta.badgeLabel}
          </span>
        </div>

        <p className="small text-secondary mb-3" style={{ lineHeight: 1.55 }}>
          {topic.explanation}
        </p>

        <div className="ml-pattern-metrics ml-tabular mb-3">
          <div className="ml-pattern-metrics__cell">
            <span className="ml-pattern-metrics__label">Attempts</span>
            <span className="ml-pattern-metrics__value">{topic.attempts ?? 0}</span>
          </div>
          <div className="ml-pattern-metrics__cell">
            <span className="ml-pattern-metrics__label">Accuracy</span>
            <span className="ml-pattern-metrics__value">{accuracyValue}</span>
          </div>
          <div className="ml-pattern-metrics__cell">
            <span className="ml-pattern-metrics__label">Last practised</span>
            <span className="ml-pattern-metrics__value">{lastPractisedValue}</span>
          </div>
          <div className="ml-pattern-metrics__cell">
            <span className="ml-pattern-metrics__label">Repeat mistakes</span>
            <span className="ml-pattern-metrics__value">{repeatMistakeValue}</span>
          </div>
        </div>
      </div>

      <div>
        <Link
          to={actionUrl}
          className={`btn btn-sm px-3 d-inline-flex align-items-center gap-2 ${
            isUrgent ? 'ml-btn-gradient' : 'btn-outline-secondary'
          }`}
        >
          <span>{meta.actionLabel}</span>
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export default PatternTopicCard;
