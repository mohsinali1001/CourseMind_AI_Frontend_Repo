import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { ALERT_TYPE } from '../constants';

/**
 * AgentAlertsList - Displays high/medium priority alerts from the Simple Reflex Agent.
 */
export default function AgentAlertsList({
    courseId,
    alerts = [],
}) {
    if (alerts.length === 0) {
        return (
            <div className="study-advisor-card h-100">
                <div className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-bell text-secondary fs-5" aria-hidden="true" />
                    <h3 className="h6 fw-bold text-dark mb-0">Study Alerts</h3>
                </div>
                <div className="study-advisor-subcard d-flex align-items-center gap-2.5 text-xs text-secondary mt-2">
                    <i className="bi bi-shield-check text-success fs-5 flex-shrink-0" aria-hidden="true" />
                    <div>
                        <strong className="text-dark d-block">All Clear</strong>
                        <span>No urgent study alerts or failing documents found.</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="study-advisor-card h-100">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-exclamation-triangle-fill text-danger fs-5" aria-hidden="true" />
                    <h3 className="h6 fw-bold text-dark mb-0">Study Alerts</h3>
                </div>
                <span className="study-header-pill study-header-pill--danger">
                    {alerts.length} {alerts.length === 1 ? 'alert' : 'alerts'}
                </span>
            </div>

            <div className="d-flex flex-column gap-2.5">
                {alerts.map((alert, idx) => {
                    const isWeak = alert.type === ALERT_TYPE.WEAK_TOPIC;
                    const isHigh = alert.priority === 'high';

                    return (
                        <div
                            key={idx}
                            className={`study-advisor-alert ${isHigh ? 'is-high' : 'is-medium'}`}
                        >
                            <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                                <span className="text-dark fw-bold text-xs">
                                    {isWeak ? alert.topic_title || 'Weak Topic' : 'Document Alert'}
                                </span>
                                <span
                                    className={`study-header-pill ${
                                        isHigh ? 'study-header-pill--danger' : 'study-header-pill--warning'
                                    }`}
                                >
                                    {alert.priority || 'medium'}
                                </span>
                            </div>

                            <p className="text-secondary text-2xs mb-2 lh-base">
                                {alert.message}
                            </p>

                            <div>
                                {isWeak && alert.topic_id ? (
                                    <Link
                                        to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${alert.topic_id}`}
                                        className="study-practise-btn text-decoration-none"
                                    >
                                        <i className="bi bi-lightning-charge" aria-hidden="true" />
                                        <span>Practise Now</span>
                                    </Link>
                                ) : (
                                    <Link
                                        to={coursePath(courseId, COURSE_TAB.DOCUMENTS)}
                                        className="study-item-action-btn study-item-action-btn--neutral text-decoration-none"
                                    >
                                        <i className="bi bi-arrow-repeat" aria-hidden="true" />
                                        <span>Review Documents</span>
                                    </Link>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
