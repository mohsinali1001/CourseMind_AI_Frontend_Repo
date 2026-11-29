const SUMMARY_COUNT_FIELDS = [
  { key: 'total_samples', label: 'Total samples' },
  { key: 'labelled_questions', label: 'Labelled questions' },
  { key: 'questions', label: 'Questions' },
  { key: 'training_examples', label: 'Training examples' },
  { key: 'assessed_topic_histories', label: 'Assessed histories' },
  { key: 'topic_histories', label: 'Topic histories' },
  { key: 'attempts', label: 'Attempts' },
  { key: 'students', label: 'Students' },
  { key: 'syllabus_topics', label: 'Syllabus topics' },
  { key: 'topics_ready', label: 'Topics ready' },
];

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function capitalizeWord(value) {
  const str = String(value || '');
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function buildLevelPills(trainingData) {
  if (!trainingData || typeof trainingData !== 'object') {
    return [];
  }

  const levelCounts =
    trainingData.level_counts && typeof trainingData.level_counts === 'object'
      ? trainingData.level_counts
      : {};
  const minPerLevel = isFiniteNumber(trainingData.minimum_per_level)
    ? trainingData.minimum_per_level
    : null;

  const hasReadyList = Array.isArray(trainingData.levels_ready);
  const hasLeftOutList = Array.isArray(trainingData.levels_left_out);

  if (hasReadyList || hasLeftOutList) {
    const pills = [];

    if (hasReadyList) {
      for (const level of trainingData.levels_ready) {
        const count = isFiniteNumber(levelCounts[level]) ? levelCounts[level] : null;
        let detail = 'ready';
        if (count != null && minPerLevel != null) {
          detail = `${count} / ${minPerLevel} ready`;
        } else if (count != null) {
          detail = `${count} ready`;
        }
        pills.push({
          key: `ready-${level}`,
          ready: true,
          text: `${capitalizeWord(level)}: ${detail}`,
        });
      }
    }

    if (hasLeftOutList) {
      for (const item of trainingData.levels_left_out) {
        const level = item?.level ?? '';
        const count = isFiniteNumber(item?.examples)
          ? item.examples
          : isFiniteNumber(levelCounts[level])
            ? levelCounts[level]
            : null;
        let detail = 'needed';
        if (count != null && minPerLevel != null) {
          detail = `${count} / ${minPerLevel} needed`;
        } else if (count != null) {
          detail = `${count} examples`;
        }
        pills.push({
          key: `needed-${level}`,
          ready: false,
          text: `${capitalizeWord(level)}: ${detail}`,
        });
      }
    }

    return pills;
  }

  return Object.entries(levelCounts)
    .filter(([, count]) => isFiniteNumber(count))
    .map(([level, count]) => {
      const ready = minPerLevel != null ? count >= minPerLevel : count > 0;
      const detail = minPerLevel != null ? `${count} / ${minPerLevel}` : String(count);
      return {
        key: `count-${level}`,
        ready,
        text: `${capitalizeWord(level)}: ${detail}`,
      };
    });
}

/**
 * Displays dataset readiness, threshold breakdown, and server eligibility messaging.
 */
export function DataReadinessCard({ trainingData, canTrain, message }) {
  if (!trainingData && !message && canTrain == null) {
    return null;
  }

  const isReady = Boolean(canTrain);
  const dataObj = trainingData && typeof trainingData === 'object' ? trainingData : null;

  const summaryItems = dataObj
    ? SUMMARY_COUNT_FIELDS.filter(({ key }) => isFiniteNumber(dataObj[key]))
    : [];

  const levelPills = buildLevelPills(dataObj);
  const topicsLeftOut = Array.isArray(dataObj?.topics_left_out) ? dataObj.topics_left_out : [];
  const minPerTopic = isFiniteNumber(dataObj?.minimum_examples_per_topic)
    ? dataObj.minimum_examples_per_topic
    : null;

  return (
    <section
      className={`ml-readiness-card ${
        isReady ? 'ml-readiness-card--ready' : 'ml-readiness-card--pending'
      }`}
      aria-label="Training data readiness"
    >
      <div className="d-flex align-items-start gap-2">
        <i
          className={`bi ${
            isReady ? 'bi-check-circle-fill text-success' : 'bi-info-circle text-secondary'
          } mt-1 flex-shrink-0`}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-grow-1">
          <div className="ml-readiness-card__title">
            {isReady ? 'Ready to train' : 'More data needed to train'}
          </div>
          {message ? <p className="ml-readiness-card__message mb-0 mt-1">{message}</p> : null}

          {levelPills.length > 0 ? (
            <div className="d-flex flex-wrap gap-2 mt-2 pt-1">
              {levelPills.map((pill) => (
                <span
                  key={pill.key}
                  className={`ml-pill ${pill.ready ? 'ml-pill--ready' : 'ml-pill--needed'} ml-tabular`}
                >
                  <i
                    className={`bi ${pill.ready ? 'bi-check-lg' : 'bi-dash-circle'}`}
                    aria-hidden="true"
                  />
                  {pill.text}
                </span>
              ))}
            </div>
          ) : null}

          {topicsLeftOut.length > 0 ? (
            <div className="d-flex flex-wrap gap-2 mt-2 pt-1">
              {topicsLeftOut.map((topic, index) => {
                const label = topic.topic_title || topic.topic_id || `Topic ${index + 1}`;
                const count = isFiniteNumber(topic.examples) ? topic.examples : null;
                return (
                  <span
                    key={topic.topic_id || `${label}-${index}`}
                    className="ml-pill ml-pill--needed ml-tabular"
                  >
                    <i className="bi bi-dash-circle" aria-hidden="true" />
                    {label}
                    {count != null
                      ? `: ${count}${minPerTopic != null ? ` / ${minPerTopic}` : ''}`
                      : ''}
                  </span>
                );
              })}
            </div>
          ) : null}

          {summaryItems.length > 0 ? (
            <div className="d-flex flex-wrap gap-2 mt-2 pt-1">
              {summaryItems.map(({ key, label }) => (
                <span key={key} className="ml-pill ml-pill--neutral ml-tabular">
                  {label}: {dataObj[key]}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default DataReadinessCard;
