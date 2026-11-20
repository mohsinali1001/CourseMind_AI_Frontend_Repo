import { Link } from 'react-router-dom';
import { coursePath, COURSE_TAB } from '@/constants/routes';

/**
 * Redesigned Frequency Grounding Notice Panel.
 * Appears when course_has_frequency_data is false to guide students to map past questions.
 */
export default function TopicFrequencyNotice({ courseId }) {
    return (
        <div className="frequency-notice-panel p-3.5 p-md-4 rounded-4 mb-4 border d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 shadow-2xs">
            <div className="d-flex align-items-start gap-3">
                <div
                    className="badge-soft-warning rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 mt-0.5"
                    style={{ width: 38, height: 38 }}
                >
                    <i className="bi bi-lightbulb-fill text-warning fs-5" aria-hidden="true" />
                </div>
                <div>
                    <h2 className="h6 fw-bold text-dark mb-1">No past-paper data yet</h2>
                    <p className="text-secondary text-xs mb-0" style={{ maxWidth: '44rem', lineHeight: 1.5 }}>
                        Map reviewed past-paper questions to topics (Stage 4 screen) to see how often topics appear in previous exams.
                    </p>
                </div>
            </div>

            <Link
                to={coursePath(courseId, COURSE_TAB.PAST_PAPERS)}
                className="btn btn-sm btn-white border border-warning-subtle text-dark fw-semibold text-xs shadow-2xs text-nowrap d-inline-flex align-items-center gap-2 px-3 py-2 align-self-start align-self-md-center"
            >
                <i className="bi bi-journal-bookmark-fill text-primary" aria-hidden="true" />
                <span>Go to Past Papers</span>
                <i className="bi bi-arrow-right text-muted ms-0.5" aria-hidden="true" />
            </Link>
        </div>
    );
}
