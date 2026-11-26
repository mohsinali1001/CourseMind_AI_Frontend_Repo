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
            <div className="study-advisor-card text-center mb-4">
                <div
                    className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: 56, height: 56 }}
                >
                    <i className="bi bi-check2-all fs-3 text-primary" aria-hidden="true" />
                </div>
                <h3 className="h6 fw-bold text-dark mb-1">No Immediate Topic Recommendation</h3>
                <p className="text-secondary text-xs mb-3 mx-auto" style={{ maxWidth: 420 }}>
                    Upload course documents, set an exam date, and complete practice questions to let
                    the utility agent identify your highest-value revision topics.
                </p>
                <div>
                    <Link
                        to={coursePath(courseId, COURSE_TAB.PRACTICE)}
                        className="study-header-btn study-header-btn--primary text-decoration-none"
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
        <div className="next-best-action-card mb-4">
            <div className="next-best-action-card__left">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="study-header-pill study-header-pill--primary">
                        <i className="bi bi-stars" aria-hidden="true" />
                        <span>Next Best Action</span>
                    </span>
                    <span className="study-header-pill study-header-pill--neutral">
                        <span>Utility-Based Agent</span>
                    </span>
                </div>

                <h3 className="next-best-action-card__title">
                    {topic_title || 'Recommended Topic'}
                </h3>

                {reasons.length > 0 && (
                    <div className="d-flex flex-column gap-2">
                        {reasons.map((reason, idx) => (
                            <div key={idx} className="next-best-action-card__reason">
                                <i className="bi bi-check-circle-fill text-primary flex-shrink-0" aria-hidden="true" />
                                <span>{reason}</span>
                            </div>
                        ))}
                    </div>
                )}

                <div className="next-best-action-card__actions">
                    <Link
                        to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${topic_id}`}
                        className="study-header-btn study-header-btn--primary text-decoration-none"
                    >
                        <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                        <span>Practise This Topic</span>
                    </Link>
                    <Link
                        to={coursePath(courseId, COURSE_TAB.INSIGHTS)}
                        className="study-header-btn study-header-btn--secondary text-decoration-none"
                    >
                        <i className="bi bi-graph-up-arrow" aria-hidden="true" />
                        <span>View in Insights</span>
                    </Link>
                </div>
            </div>

            <div className="next-best-action-card__score">
                <span className="next-best-action-card__score-label">
                    Utility Score
                </span>
                <span className="next-best-action-card__score-value">
                    {scoreVal}%
                </span>
                <span className="next-best-action-card__score-caption">
                    Weighted by weakness, frequency &amp; exam urgency
                </span>
            </div>
        </div>
    );
}
