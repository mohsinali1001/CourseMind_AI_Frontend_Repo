import { Link } from 'react-router-dom';
import { coursePath, COURSE_TAB } from '@/constants/routes';

function needsSuggestTopicsAction(gap) {
    const type = typeof gap?.gap_type === 'string' ? gap.gap_type.toLowerCase() : '';
    if (type === 'often_examined_but_weak') return false;
    if (
        type === 'no_material' ||
        type === 'thin_material' ||
        type.includes('unmapped') ||
        type.includes('past_paper') ||
        type.includes('no_exam')
    ) {
        return true;
    }
    return (
        gap?.past_paper_count === 0 ||
        gap?.mapped_questions_count === 0 ||
        gap?.question_count === 0 ||
        (typeof gap?.unmapped_questions_count === 'number' && gap.unmapped_questions_count > 0)
    );
}

/**
 * Deterministic action routing for a curriculum gap item:
 * - no_material / thin_material -> Link Material drawer + View in Documents (+ Suggest topics)
 * - material_but_no_practice / often_examined_but_weak -> Practise Topic (+ Check readiness for weak)
 * - never_assessed -> Start Assessment
 * - unknown gap_type -> Review Topic (Syllabus or Practice fallback)
 */
export default function GapActionButton({ gap, courseId, onOpenLinkDrawer }) {
    const type = gap?.gap_type;
    const topicId = gap?.topic_id;
    const topicParam = topicId ? `&topic=${encodeURIComponent(topicId)}` : '';
    const suggestTopicsLink = courseId ? (
        <Link
            to={`${coursePath(courseId, COURSE_TAB.PAST_PAPERS)}?suggest=1`}
            className="gap-action-btn is-secondary is-compact"
        >
            <i className="bi bi-stars" aria-hidden="true" />
            <span>Suggest topics</span>
        </Link>
    ) : null;
    const showSuggestTopics = needsSuggestTopicsAction(gap);

    if (type === 'no_material' || type === 'thin_material') {
        const linkedCount = type === 'no_material' ? 0 : 1;
        return (
            <>
                <button
                    type="button"
                    className="gap-action-btn is-primary"
                    onClick={() =>
                        onOpenLinkDrawer?.({
                            id: topicId,
                            title: gap.topic_title,
                            coverageLevel: type,
                            linkedCount,
                        })
                    }
                >
                    <i className="bi bi-link-45deg" aria-hidden="true" />
                    <span>Link Material</span>
                </button>
                <Link
                    to={coursePath(courseId, COURSE_TAB.DOCUMENTS)}
                    className="gap-action-btn is-secondary is-compact"
                >
                    <span>View in Documents</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
                {showSuggestTopics ? suggestTopicsLink : null}
            </>
        );
    }

    if (type === 'material_but_no_practice' || type === 'often_examined_but_weak') {
        return (
            <>
                <Link
                    to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?mode=generated${topicParam}`}
                    className="gap-action-btn is-primary"
                >
                    <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                    <span>Practise Topic</span>
                </Link>
                {type === 'often_examined_but_weak' && courseId ? (
                    <Link
                        to={`${coursePath(courseId, COURSE_TAB.INSIGHTS)}?view=readiness${topicParam}`}
                        className="gap-action-btn is-secondary is-compact"
                    >
                        <span>Check readiness</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                ) : null}
                {showSuggestTopics ? suggestTopicsLink : null}
            </>
        );
    }

    if (type === 'never_assessed') {
        return (
            <>
                <Link
                    to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?mode=generated${topicParam}`}
                    className="gap-action-btn is-primary"
                >
                    <i className="bi bi-clipboard-check" aria-hidden="true" />
                    <span>Start Assessment</span>
                </Link>
                {showSuggestTopics ? suggestTopicsLink : null}
            </>
        );
    }

    const fallbackTo = topicId
        ? `${coursePath(courseId, COURSE_TAB.SYLLABUS)}?topic=${encodeURIComponent(topicId)}`
        : coursePath(courseId, COURSE_TAB.PRACTICE);

    return (
        <>
            <Link to={fallbackTo} className="gap-action-btn is-secondary">
                <span>Review Topic</span>
                <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
            {showSuggestTopics ? suggestTopicsLink : null}
        </>
    );
}
