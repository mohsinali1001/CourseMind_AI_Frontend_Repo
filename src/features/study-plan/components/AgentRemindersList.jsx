import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { REMINDER_REASON } from '../constants';

/**
 * AgentRemindersList - Displays Model-Based Reflex Agent topic practice reminders.
 */
export default function AgentRemindersList({
    courseId,
    reminders = [],
}) {
    if (reminders.length === 0) {
        return (
            <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs h-100">
                <div className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-clock-history text-secondary fs-5" aria-hidden="true" />
                    <h3 className="h6 fw-bold text-dark mb-0">Topic Reminders</h3>
                </div>
                <div className="d-flex align-items-center gap-2.5 p-3 rounded-3 bg-light border border-light-subtle text-xs text-secondary mt-1">
                    <i className="bi bi-calendar-check text-primary fs-5 flex-shrink-0" aria-hidden="true" />
                    <div>
                        <strong className="text-dark d-block">Up to Date</strong>
                        <span>All syllabus topics have been recently practised.</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-clock-history text-warning fs-5" aria-hidden="true" />
                    <h3 className="h6 fw-bold text-dark mb-0">Topic Reminders</h3>
                </div>
                <span className="badge badge-soft-warning rounded-pill text-2xs fw-bold px-2 py-0.5">
                    {reminders.length} {reminders.length === 1 ? 'topic' : 'topics'}
                </span>
            </div>

            <div className="d-flex flex-column gap-2.5">
                {reminders.map((reminder, idx) => {
                    const isInactive = reminder.reason === REMINDER_REASON.INACTIVE_TOPIC;

                    return (
                        <div
                            key={idx}
                            className="p-3 rounded-3 border border-light-subtle bg-light hover-shadow-2xs transition-all"
                        >
                            <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                                <span className="text-dark fw-bold text-xs text-truncate" style={{ maxWidth: 220 }}>
                                    {reminder.topic_title || 'Topic Reminder'}
                                </span>
                                {isInactive && reminder.days_since_practice && (
                                    <span className="badge badge-soft-warning rounded-pill text-2xs fw-bold px-2 py-0.5 font-monospace">
                                        {reminder.days_since_practice}d inactive
                                    </span>
                                )}
                            </div>

                            <p className="text-secondary text-2xs mb-2 lh-base">
                                {reminder.message}
                            </p>

                            <div className="pt-0.5 d-flex align-items-center justify-content-between">
                                {reminder.attempts != null && (
                                    <span className="text-muted text-2xs">
                                        {reminder.attempts} {reminder.attempts === 1 ? 'attempt' : 'attempts'}
                                    </span>
                                )}
                                <Link
                                    to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${reminder.topic_id}`}
                                    className="btn btn-sm btn-white border border-light-subtle text-primary text-2xs px-2.5 py-1 shadow-2xs d-inline-flex align-items-center gap-1 ms-auto"
                                >
                                    <i className="bi bi-play-circle" aria-hidden="true" />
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
