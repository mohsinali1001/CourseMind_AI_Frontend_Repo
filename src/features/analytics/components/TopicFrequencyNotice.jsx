import { Link } from 'react-router-dom';
import { coursePath, COURSE_TAB } from '@/constants/routes';

/**
 * TopicFrequencyNotice - Calm data-sufficiency warning banner.
 */
export default function TopicFrequencyNotice({ courseId }) {
    return (
        <div className="frequency-notice-panel" role="status">
            <div className="d-flex align-items-start gap-2.5 min-w-0">
                <i
                    className="bi bi-exclamation-triangle-fill fs-5 flex-shrink-0"
                    style={{ color: '#D97706', marginTop: 1 }}
                    aria-hidden="true"
                />
                <div>
                    <div className="fw-bold mb-0.5" style={{ color: '#92400E' }}>
                        No past-paper data yet
                    </div>
                    <p className="mb-0" style={{ color: '#92400E', lineHeight: 1.45 }}>
                        Map reviewed past-paper questions to topics to see how often topics appear in previous exams.
                    </p>
                </div>
            </div>

            <Link
                to={coursePath(courseId, COURSE_TAB.PAST_PAPERS)}
                className="btn btn-sm btn-white border border-warning-subtle text-dark fw-semibold text-xs shadow-2xs text-nowrap d-inline-flex align-items-center gap-2 px-3 py-1.5 rounded-3"
            >
                <i className="bi bi-journal-bookmark-fill text-primary" aria-hidden="true" />
                <span>Go to Past Papers</span>
                <i className="bi bi-arrow-right text-muted" aria-hidden="true" />
            </Link>
        </div>
    );
}
