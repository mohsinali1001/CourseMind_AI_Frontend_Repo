import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';

function formatSourceLabel(source) {
    if (!source) return null;
    const title = source.document_title || 'Course Document';
    const start = source.page_start;
    const end = source.page_end;

    if (start != null && end != null && start !== end) {
        return `See pages ${start}–${end} of ${title}`;
    }
    if (start != null) {
        return `See page ${start} of ${title}`;
    }
    return `See ${title}`;
}

/**
 * MistakeFollowUpCard - Renders immediately below the explanation after an
 * incorrect MCQ attempt, surfacing source citations and syllabus/practice actions.
 */
export default function MistakeFollowUpCard({
    courseId,
    followUp,
    source,
    fallbackTopicId = null,
    onPractiseTopic,
}) {
    if (!followUp && !source) return null;

    const topicId = followUp?.topic_id || fallbackTopicId || null;
    const title = followUp?.title || 'Revise this topic';
    const description =
        followUp?.description ||
        'Review the linked source material, then practise another question from this topic.';
    const recommendedStep = followUp?.recommended_next_step || null;
    const sourceLabel = formatSourceLabel(source);

    const syllabusUrl = topicId
        ? `${coursePath(courseId, COURSE_TAB.SYLLABUS)}?topic=${encodeURIComponent(topicId)}`
        : coursePath(courseId, COURSE_TAB.SYLLABUS);

    return (
        <div className="mistake-followup-card" role="region" aria-label="Recommended next step">
            <div className="mistake-followup-card__header">
                <span className="mistake-followup-card__eyebrow">
                    <i className="bi bi-lightbulb-fill" aria-hidden="true" />
                    <span>Recommended Next Step</span>
                </span>
                <h4 className="mistake-followup-card__title">{title}</h4>
            </div>

            <p className="mistake-followup-card__body">{description}</p>
            {recommendedStep && recommendedStep !== description && (
                <p className="mistake-followup-card__step">{recommendedStep}</p>
            )}

            {sourceLabel && (
                <div>
                    <Link
                        to={coursePath(courseId, COURSE_TAB.DOCUMENTS)}
                        className="mistake-source-pill"
                    >
                        <i className="bi bi-file-earmark-text" aria-hidden="true" />
                        <span className="text-truncate">{sourceLabel}</span>
                    </Link>
                </div>
            )}

            <div className="mistake-followup-card__actions">
                <Link to={syllabusUrl} className="mistake-btn-secondary">
                    <i className="bi bi-diagram-3" aria-hidden="true" />
                    <span>Open Topic in Syllabus</span>
                </Link>

                {onPractiseTopic && (
                    <button
                        type="button"
                        onClick={() => onPractiseTopic(topicId)}
                        className="mistake-btn-primary"
                    >
                        <i className="bi bi-arrow-repeat" aria-hidden="true" />
                        <span>Practise Topic Again</span>
                    </button>
                )}
            </div>
        </div>
    );
}
