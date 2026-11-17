import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

/**
 * CourseFeatureCard - Visual spotlight card for academic modules:
 * AI Assistant, Syllabus Topics, Past Papers, and Practice MCQs.
 */
export default function CourseFeatureCard({
    title,
    subtitle,
    description,
    icon = 'bi-stars',
    iconVariant = 'primary',
    phaseBadge = 'Upcoming',
    highlights = [],
    actionLabel = 'Explore Module',
    actionIcon = 'bi-arrow-right',
    onAction,
    featured = false,
}) {
    return (
        <div
            className={`card h-100 rounded-4 bg-white p-4 d-flex flex-column justify-content-between transition-all ${
                featured
                    ? 'border-2 border-primary shadow'
                    : 'border border-light-subtle shadow-sm card-interactive'
            }`}
        >
            <div>
                {/* Header: Icon & Phase Badge */}
                <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                    <div className={`icon-tile icon-tile--${iconVariant}`}>
                        <i className={`bi ${icon}`} aria-hidden="true" />
                    </div>
                    <Badge variant={featured ? 'primary' : 'neutral'} soft className="text-xs fw-bold px-2.5 py-1">
                        {phaseBadge}
                    </Badge>
                </div>

                {/* Title & Subtitle */}
                <h3 className="h5 fw-bold text-dark mb-1">{title}</h3>
                {subtitle && <p className="text-xs text-primary fw-semibold mb-2">{subtitle}</p>}
                <p className="text-secondary text-sm mb-3" style={{ lineHeight: 1.5 }}>
                    {description}
                </p>

                {/* Highlights List */}
                {highlights.length > 0 && (
                    <ul className="list-unstyled mb-4 d-flex flex-column gap-1.5 text-xs text-secondary">
                        {highlights.map((item, idx) => (
                            <li key={idx} className="d-flex align-items-center gap-2">
                                <i className="bi bi-check2 text-primary" aria-hidden="true" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Action Trigger */}
            <div className="pt-3 border-top mt-auto">
                <Button
                    variant={featured ? 'gradient' : 'white'}
                    size="sm"
                    onClick={onAction}
                    rightIcon={actionIcon ? <i className={`bi ${actionIcon}`} aria-hidden="true" /> : null}
                    className="w-100 py-2 rounded-3 text-sm fw-semibold"
                >
                    {actionLabel}
                </Button>
            </div>
        </div>
    );
}
