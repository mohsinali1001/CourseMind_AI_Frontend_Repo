import { Link } from 'react-router-dom';
import { coursePath, COURSE_TAB } from '@/constants/routes';

/**
 * TopicInsightsStats - 3 standardized 12px-radius KPI summary cards.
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
        <div className="insights-stats-grid">
            {cards.map((card) => (
                <div key={card.label} className="insights-stat-card">
                    <div className="flex-grow-1 min-w-0">
                        <span className="insights-stat-eyebrow">{card.label}</span>
                        <div className="insights-stat-value">{card.value}</div>
                        <div className="insights-stat-subtext text-truncate">
                            {card.link ? (
                                <Link
                                    to={card.link}
                                    className="text-primary text-decoration-none fw-semibold d-inline-flex align-items-center gap-1"
                                >
                                    <span>{card.subtext}</span>
                                    <i className="bi bi-arrow-right" aria-hidden="true" />
                                </Link>
                            ) : (
                                card.subtext
                            )}
                        </div>
                    </div>

                    <div className={`badge-soft-${card.variant} insights-stat-icon`}>
                        <i
                            className={`bi ${card.icon} fs-5 text-${
                                card.variant === 'neutral'
                                    ? 'secondary'
                                    : card.variant === 'violet'
                                      ? 'purple'
                                      : card.variant
                            }`}
                            aria-hidden="true"
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}
