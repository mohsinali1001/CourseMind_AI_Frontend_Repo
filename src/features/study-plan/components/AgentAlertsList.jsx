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
            <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs h-100">
                <div className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-bell text-secondary fs-5" aria-hidden="true" />
                    <h3 className="h6 fw-bold text-dark mb-0">Study Alerts</h3>
                </div>
                <div className="d-flex align-items-center gap-2.5 p-3 rounded-3 bg-light border border-light-subtle text-xs text-secondary mt-1">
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
        <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-exclamation-triangle-fill text-danger fs-5" aria-hidden="true" />
                    <h3 className="h6 fw-bold text-dark mb-0">Study Alerts</h3>
                </div>
                <span className="badge badge-soft-danger rounded-pill text-2xs fw-bold px-2 py-0.5">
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
                            className={`p-3 rounded-3 border transition-all ${
                                isHigh
                                    ? 'border-danger border-opacity-30 bg-danger bg-opacity-10'
                                    : 'border-warning border-opacity-30 bg-warning bg-opacity-10'
                            }`}
                        >
                            <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                                <span className="text-dark fw-bold text-xs">
                                    {isWeak ? alert.topic_title || 'Weak Topic' : 'Document Alert'}
                                </span>
                                <span
                                    className={`badge rounded-pill text-2xs fw-bold px-2 py-0.5 ${
                                        isHigh ? 'badge-soft-danger' : 'badge-soft-warning'
                                    }`}
                                >
                                    {alert.priority || 'medium'}
                                </span>
                            </div>

                            <p className="text-secondary text-2xs mb-2 lh-base">
                                {alert.message}
                            </p>

                            <div className="pt-0.5">
                                {isWeak && alert.topic_id ? (
                                    <Link
                                        to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${alert.topic_id}`}
                                        className="btn btn-sm btn-white border text-primary text-2xs px-2.5 py-1 shadow-2xs d-inline-flex align-items-center gap-1"
                                    >
                                        <i className="bi bi-lightning-charge" aria-hidden="true" />
                                        <span>Practise Now</span>
                                    </Link>
                                ) : (
                                    <Link
                                        to={coursePath(courseId, COURSE_TAB.DOCUMENTS)}
                                        className="btn btn-sm btn-white border text-secondary text-2xs px-2.5 py-1 shadow-2xs d-inline-flex align-items-center gap-1"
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
