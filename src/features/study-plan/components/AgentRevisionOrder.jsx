import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';

/**
 * AgentRevisionOrder - Displays topics in Greedy Best-First order based on utility scores.
 */
export default function AgentRevisionOrder({
    courseId,
    revisionOrder = [],
}) {
    if (revisionOrder.length === 0) {
        return null;
    }

    return (
        <div className="card border border-light-subtle rounded-4 p-4 p-md-4.5 bg-white shadow-2xs mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3.5 pb-2.5 border-bottom border-light-subtle">
                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <i className="bi bi-sort-numeric-down text-primary fs-5" aria-hidden="true" />
                        <h3 className="h6 fw-bold text-dark mb-0">Recommended Revision Order</h3>
                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5">
                            Greedy Best-First Search
                        </span>
                    </div>
                    <p className="text-secondary text-xs mb-0">
                        Leaf topics ranked from highest to lowest utility to maximize your study efficiency.
                    </p>
                </div>
            </div>

            <div className="d-flex flex-column gap-2.5">
                {revisionOrder.map((topic, idx) => {
                    const score = Math.round(Number(topic.utility_score) || 0);
                    const accuracy = topic.accuracy_percentage != null
                        ? `${Math.round(topic.accuracy_percentage)}% acc`
                        : 'Unassessed';
                    const freq = topic.paper_frequency_percentage != null && topic.course_has_frequency_data
                        ? `${Math.round(topic.paper_frequency_percentage)}% exam freq`
                        : null;

                    return (
                        <div
                            key={topic.topic_id || idx}
                            className="p-3 px-3.5 rounded-3 border border-light-subtle bg-white hover-shadow-xs transition-all d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
                        >
                            <div className="d-flex align-items-center gap-3 min-w-0">
                                <span
                                    className="badge bg-light text-primary border border-light-subtle fw-bold text-xs rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{ width: 28, height: 28 }}
                                >
                                    #{idx + 1}
                                </span>

                                <div className="min-w-0">
                                    <h4 className="fs-6 fw-semibold text-dark mb-1 text-truncate">
                                        {topic.topic_title || 'Topic'}
                                    </h4>
                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5">
                                            {accuracy}
                                        </span>
                                        {freq && (
                                            <span className="badge badge-soft-primary rounded-pill text-2xs px-2 py-0.5">
                                                {freq}
                                            </span>
                                        )}
                                        {topic.days_to_exam != null && (
                                            <span className="text-secondary text-2xs">
                                                {topic.days_to_exam}d to exam
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Score & Action */}
                            <div className="d-flex align-items-center gap-3 flex-shrink-0 ms-md-auto">
                                <div className="text-end d-none d-sm-block" style={{ minWidth: 100 }}>
                                    <span className="text-secondary text-2xs text-uppercase fw-bold d-block">
                                        Utility {score}%
                                    </span>
                                    <div className="progress rounded-pill bg-light border" style={{ height: 5, width: 90 }}>
                                        <div
                                            className="progress-bar bg-primary rounded-pill"
                                            style={{ width: `${Math.min(100, Math.max(5, score))}%` }}
                                        />
                                    </div>
                                </div>

                                <Link
                                    to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${topic.topic_id}`}
                                    className="btn btn-sm btn-white border border-light-subtle text-primary text-xs px-3 py-1.5 shadow-2xs d-inline-flex align-items-center gap-1.5"
                                >
                                    <i className="bi bi-lightning-charge" aria-hidden="true" />
                                    <span>Practise</span>
                                </Link>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
