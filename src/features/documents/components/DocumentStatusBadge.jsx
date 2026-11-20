import Badge from '@/components/ui/Badge';
import { DOCUMENT_STATUS } from '../constants';

/** Status as colour + text + icon. Processing shows a small spinner. */
export default function DocumentStatusBadge({ status }) {
    const config = DOCUMENT_STATUS[status];
    if (!config) return <Badge variant="neutral">{status}</Badge>;

    const icon =
        status === 'processing' ? (
            <span className="spinner-border document-status-spinner" aria-hidden="true" />
        ) : (
            <i className={`bi ${config.icon}`} aria-hidden="true" />
        );

    return (
        <Badge variant={config.variant} icon={icon}>
            {config.label}
        </Badge>
    );
}
