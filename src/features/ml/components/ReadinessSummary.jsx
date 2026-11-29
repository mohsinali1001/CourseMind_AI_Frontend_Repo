/**
 * 4-tile readiness summary grid rendering counts returned directly by the server.
 */
export function ReadinessSummary({ summary }) {
  if (!summary || typeof summary !== 'object') {
    return null;
  }

  const totalTopics = typeof summary.topics === 'number' ? summary.topics : 0;
  const assessed = typeof summary.assessed === 'number' ? summary.assessed : 0;
  const notAssessed =
    typeof summary.not_assessed === 'number'
      ? summary.not_assessed
      : Math.max(0, totalTopics - assessed);

  const byBand = summary.by_band && typeof summary.by_band === 'object' ? summary.by_band : {};
  const strongCount = byBand.high ?? byBand.strong ?? 0;
  const needsFocusCount =
    (byBand.medium ?? byBand.developing ?? 0) + (byBand.low ?? byBand.weak ?? 0);

  return (
    <div className="row g-3">
      <div className="col-12 col-sm-6 col-lg-3">
        <div className="ml-readiness-tile h-100">
          <span className="ml-eyebrow">Assessed Topics</span>
          <div className="ml-readiness-tile__value ml-tabular">
            {assessed} of {totalTopics}
          </div>
          <span className="small text-secondary">Topics with practice history</span>
        </div>
      </div>

      <div className="col-12 col-sm-6 col-lg-3">
        <div className="ml-readiness-tile h-100">
          <span className="ml-eyebrow">Not Yet Assessed</span>
          <div className="ml-readiness-tile__value ml-tabular">{notAssessed}</div>
          <span className="small text-secondary">No graded attempts yet</span>
        </div>
      </div>

      <div className="col-12 col-sm-6 col-lg-3">
        <div className="ml-readiness-tile h-100">
          <span className="ml-eyebrow">High Readiness</span>
          <div className="ml-readiness-tile__value ml-readiness-tile__value--strong ml-tabular">
            {strongCount} {strongCount === 1 ? 'topic' : 'topics'}
          </div>
          <span className="small text-secondary">Strong predicted band</span>
        </div>
      </div>

      <div className="col-12 col-sm-6 col-lg-3">
        <div className="ml-readiness-tile h-100">
          <span className="ml-eyebrow">Moderate &amp; Low</span>
          <div className="ml-readiness-tile__value ml-readiness-tile__value--focus ml-tabular">
            {needsFocusCount} {needsFocusCount === 1 ? 'topic' : 'topics'}
          </div>
          <span className="small text-secondary">Topics suited for revision</span>
        </div>
      </div>
    </div>
  );
}

export default ReadinessSummary;
