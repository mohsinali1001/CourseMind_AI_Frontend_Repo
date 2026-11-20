import Badge from '@/components/ui/Badge';
import { PERFORMANCE_CONFIG, PERFORMANCE_LABELS } from '../constants';

/**
 * Semantic performance badge for Strong, Developing, Weak, and Not Yet Assessed topics.
 */
export default function TopicPerformanceBadge({ label, className = '' }) {
    const config = PERFORMANCE_CONFIG[label] || PERFORMANCE_CONFIG[PERFORMANCE_LABELS.NOT_ASSESSED];

    return (
        <Badge
            variant={config.variant}
            soft
            pill
            icon={<i className={`bi ${config.icon} text-${config.variant === 'neutral' ? 'secondary' : config.variant}`} aria-hidden="true" />}
            className={`text-nowrap ${className}`.trim()}
            title={config.description}
        >
            {config.label}
        </Badge>
    );
}
