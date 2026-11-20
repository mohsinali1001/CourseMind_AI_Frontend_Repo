import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';

/**
 * AgentNextBestAction - Hero recommendation card displaying the utility-based best topic.
 */
export default function AgentNextBestAction({
    courseId,
    nextAction,
}) {
    if (!nextAction) {
        return (
            <div className="card border border-light-subtle rounded-4 p-4 p-md-5 bg-white text-center mb-4 shadow-sm">
                <div
                    className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: 64, height: 64 }}
                >
                    <i className="bi bi-check2-all fs-2 text-primary" aria-hidden="true" />
                </div>
                <h3 className="h6 fw-bold text-dark mb-1">No Immediate Topic Recommendation</h3>
                <p className="text-secondary text-xs mb-3 mx-auto" style={{ maxWidth: 420 }}>
                    Upload course documents, set an exam date, and complete practice questions to let
                    the utility agent identify your highest-value revision topics.
                </p>
                <div>
                    <Link
                        to={coursePath(courseId, COURSE_TAB.PRACTICE)}
                        className="btn btn-sm btn-gradient text-xs px-3.5 py-2 shadow-sm d-inline-flex align-items-center gap-1.5"
                    >
                        <i className="bi bi-lightning-charge" aria-hidden="true" />
                        <span>Go to Practice Questions</span>
                    </Link>
                </div>
            </div>
        );
    }

    const { topic_id, topic_title, utility_score, reasons = [] } = nextAction;
    const scoreVal = Math.round(Number(utility_score) || 0);

    return (
        <div className="card border-0 rounded-4 p-4 p-md-4.5 bg-white shadow-sm mb-4 next-best-action-card position-relative overflow-hidden">
            <div className="d-flex flex-column flex-md-row align-items-md-start justify-content-between gap-4">
                {/* Left content */}
                <div className="flex-grow-1">
                    <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                        <span className="badge badge-soft-primary rounded-pill text-2xs fw-bold px-2.5 py-1 d-inline-flex align-items-center gap-1">
                            <i className="bi bi-stars text-primary" aria-hidden="true" />
                            Next Best Action
                        </span>
                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2.5 py-1">
                            Utility-Based Agent
                        </span>
                    </div>

                    <h3 className="h5 fw-bold text-dark mb-2.5 letter-spacing-tight">
                        {topic_title || 'Recommended Topic'}
                    </h3>

                    {/* Reasons list */}
                    {reasons.length > 0 && (
                        <div className="d-flex flex-column gap-1.5 mb-3.5">
                            {reasons.map((reason, idx) => (
                                <div key={idx} className="d-flex align-items-center gap-2 text-xs text-secondary">
                                    <i className="bi bi-check-circle-fill text-primary flex-shrink-0" aria-hidden="true" />
                                    <span>{reason}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Call to action */}
                    <div className="d-flex align-items-center gap-2.5 flex-wrap">
                        <Link
                            to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${topic_id}`}
                            className="btn btn-sm btn-gradient text-xs px-4 py-2 shadow-sm d-inline-flex align-items-center gap-2"
                        >
                            <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                            <span>Practise This Topic</span>
                        </Link>
                        <Link
                            to={coursePath(courseId, COURSE_TAB.INSIGHTS)}
                            className="btn btn-sm btn-white border border-light-subtle text-secondary text-xs px-3 py-2 shadow-2xs d-inline-flex align-items-center gap-1.5"
                        >
                            <i className="bi bi-graph-up-arrow" aria-hidden="true" />
                            <span>View in Insights</span>
                        </Link>
                    </div>
                </div>

                {/* Right score card */}
                <div className="flex-shrink-0 text-center p-3.5 rounded-3 bg-light border border-light-subtle" style={{ minWidth: 160 }}>
                    <span className="text-secondary text-2xs text-uppercase fw-bold d-block mb-1">
                        Utility Score
                    </span>
                    <span className="fs-2 fw-extrabold text-primary font-monospace d-block mb-1">
                        {scoreVal}%
                    </span>
                    <span className="text-secondary text-2xs d-block" style={{ maxWidth: 140 }}>
                        Weighted by weakness, frequency & exam urgency
                    </span>
                </div>
            </div>
        </div>
    );
}
