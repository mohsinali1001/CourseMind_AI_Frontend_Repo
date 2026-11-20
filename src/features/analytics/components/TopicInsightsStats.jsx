import { Link } from 'react-router-dom';
import { coursePath, COURSE_TAB } from '@/constants/routes';

/**
 * Redesigned 3 Metric Summary Cards:
 * 1. Weak Topics (< 50% accuracy)
 * 2. Not Yet Practised (0 attempts)
 * 3. Exam Countdown
 * Uses balanced SaaS card proportions, typography hierarchy, and subtle icon tiles.
 */
export default function TopicInsightsStats({
    courseId,
    weakCount = 0,
    unpractisedCount = 0,
    daysToExam = null,
    examDate = null,
}) {
    const formattedDate = examDate
        ? new Date(examDate).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
          })
        : null;

    let examCountdownText = 'No date set';
    let examCountdownSubtext = 'Set date in Overview';
    let examCountdownVariant = 'neutral';
    let examIcon = 'bi-calendar-event';

    if (daysToExam != null) {
        if (daysToExam > 1) {
            examCountdownText = `${daysToExam} days`;
            examCountdownSubtext = formattedDate ? `Exam scheduled for ${formattedDate}` : 'Days until examination';
            examCountdownVariant = 'violet';
            examIcon = 'bi-clock-history';
        } else if (daysToExam === 1) {
            examCountdownText = 'Tomorrow';
            examCountdownSubtext = formattedDate ? `Final review for ${formattedDate}` : 'Exam is tomorrow';
            examCountdownVariant = 'warning';
            examIcon = 'bi-alarm';
        } else if (daysToExam === 0) {
            examCountdownText = 'Today';
            examCountdownSubtext = 'Good luck on your exam today!';
            examCountdownVariant = 'danger';
            examIcon = 'bi-alarm-fill';
        } else {
            examCountdownText = 'Concluded';
            examCountdownSubtext = formattedDate ? `Exam was on ${formattedDate}` : 'Exam date passed';
            examCountdownVariant = 'neutral';
            examIcon = 'bi-calendar-check';
        }
    }

    const cards = [
        {
            label: 'WEAK TOPICS',
            value: weakCount,
            subtext:
                weakCount === 0
                    ? 'All assessed topics are on track'
                    : weakCount === 1
                      ? '1 leaf topic requires revision (< 50%)'
                      : `${weakCount} leaf topics require revision (< 50%)`,
            icon: weakCount > 0 ? 'bi-exclamation-triangle-fill' : 'bi-shield-check',
            variant: weakCount > 0 ? 'danger' : 'success',
        },
        {
            label: 'NOT YET PRACTISED',
            value: unpractisedCount,
            subtext:
                unpractisedCount === 0
                    ? 'All syllabus topics attempted'
                    : unpractisedCount === 1
                      ? '1 syllabus topic with 0 attempts'
                      : `${unpractisedCount} syllabus topics with 0 attempts`,
            icon: unpractisedCount > 0 ? 'bi-lightning-charge-fill' : 'bi-check2-all',
            variant: unpractisedCount > 0 ? 'warning' : 'success',
        },
        {
            label: 'EXAM COUNTDOWN',
            value: examCountdownText,
            subtext: examCountdownSubtext,
            icon: examIcon,
            variant: examCountdownVariant,
            link: !examDate ? coursePath(courseId, COURSE_TAB.OVERVIEW) : null,
        },
    ];

    return (
        <div className="row g-3 mb-4">
            {cards.map((card) => (
                <div key={card.label} className="col-12 col-md-4">
                    <div className="card border border-light-subtle shadow-2xs rounded-4 p-3.5 p-lg-4 h-100 bg-white">
                        <div className="d-flex align-items-start justify-content-between gap-3">
                            <div className="flex-grow-1 min-w-0">
                                <span className="text-2xs fw-bold text-muted text-uppercase letter-spacing-wide d-block mb-1">
                                    {card.label}
                                </span>
                                <div className="fs-2 fw-bold text-dark lh-1 mb-1.5">
                                    {card.value}
                                </div>
                                <div className="text-xs text-muted text-truncate">
                                    {card.link ? (
                                        <Link
                                            to={card.link}
                                            className="text-primary text-decoration-none fw-medium hover-underline d-inline-flex align-items-center gap-1"
                                        >
                                            <span>{card.subtext}</span>
                                            <i className="bi bi-arrow-right text-xs" aria-hidden="true" />
                                        </Link>
                                    ) : (
                                        card.subtext
                                    )}
                                </div>
                            </div>
                            <div
                                className={`badge-soft-${card.variant} rounded-3 d-flex align-items-center justify-content-center flex-shrink-0`}
                                style={{ width: 44, height: 44 }}
                            >
                                <i
                                    className={`bi ${card.icon} fs-5 text-${card.variant === 'neutral' ? 'secondary' : card.variant}`}
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
