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
            <div className="study-advisor-card h-100">
                <div className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-clock-history text-secondary fs-5" aria-hidden="true" />
                    <h3 className="h6 fw-bold text-dark mb-0">Topic Reminders</h3>
                </div>
                <div className="study-advisor-subcard d-flex align-items-center gap-2.5 text-xs text-secondary mt-2">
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
        <div className="study-advisor-card h-100">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-clock-history text-warning fs-5" aria-hidden="true" />
                    <h3 className="h6 fw-bold text-dark mb-0">Topic Reminders</h3>
                </div>
                <span className="study-header-pill study-header-pill--warning">
                    {reminders.length} {reminders.length === 1 ? 'topic' : 'topics'}
                </span>
            </div>

            <div className="d-flex flex-column gap-2.5">
                {reminders.map((reminder, idx) => {
                    const isInactive = reminder.reason === REMINDER_REASON.INACTIVE_TOPIC;

                    return (
                        <div key={idx} className="study-advisor-subcard">
                            <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                                <span className="text-dark fw-bold text-xs text-truncate" style={{ maxWidth: 220 }}>
                                    {reminder.topic_title || 'Topic Reminder'}
                                </span>
                                {isInactive && reminder.days_since_practice && (
                                    <span className="study-header-pill study-header-pill--warning font-monospace">
                                        {reminder.days_since_practice}d inactive
                                    </span>
                                )}
                            </div>

                            <p className="text-secondary text-2xs mb-2 lh-base">
                                {reminder.message}
                            </p>

                            <div className="d-flex align-items-center justify-content-between gap-2">
                                {reminder.attempts != null && (
                                    <span className="text-muted text-2xs">
                                        {reminder.attempts} {reminder.attempts === 1 ? 'attempt' : 'attempts'}
                                    </span>
                                )}
                                <Link
                                    to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${reminder.topic_id}`}
                                    className="study-practise-btn text-decoration-none ms-auto"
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
