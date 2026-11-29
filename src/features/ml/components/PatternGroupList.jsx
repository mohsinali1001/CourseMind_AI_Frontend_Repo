import { getLearningPatternMeta } from '../constants';
import { PatternTopicCard } from './PatternTopicCard';

/**
 * Groups topic pattern cards by detected pattern in deterministic pedagogical order.
 */
export function PatternGroupList({ courseId, topics = [] }) {
  const safeTopics = Array.isArray(topics) ? topics : [];
  if (safeTopics.length === 0) return null;

  const groupedMap = new Map();
  for (const topic of safeTopics) {
    const key = topic.pattern || 'unknown';
    if (!groupedMap.has(key)) {
      groupedMap.set(key, []);
    }
    groupedMap.get(key).push(topic);
  }

  const orderedGroups = Array.from(groupedMap.entries())
    .map(([pattern, items]) => ({
      pattern,
      meta: getLearningPatternMeta(pattern),
      items,
    }))
    .sort((a, b) => a.meta.order - b.meta.order);

  return (
    <div className="d-flex flex-column gap-4">
      {orderedGroups.map(({ pattern, meta, items }) => {
        const headingId = `ml-pattern-group-${pattern}`;
        return (
          <section key={pattern} aria-labelledby={headingId} className="ml-pattern-group">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span
                className={`ml-pattern-dot ml-pattern-dot--${meta.tone}`}
                aria-hidden="true"
              />
              <h3 id={headingId} className="h5 fw-bold text-dark mb-0">
                {meta.label}
              </h3>
              <span className={`ml-pattern-pill ml-pattern-pill--${meta.tone} ml-tabular`}>
                {items.length} {items.length === 1 ? 'topic' : 'topics'}
              </span>
            </div>

            <div className="row g-4">
              {items.map((topic) => (
                <div key={topic.topic_id} className="col-12 col-md-6">
                  <PatternTopicCard courseId={courseId} topic={topic} />
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default PatternGroupList;
