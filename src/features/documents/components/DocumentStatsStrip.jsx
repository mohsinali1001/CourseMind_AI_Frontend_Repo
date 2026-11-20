import { DOCUMENT_STATUS } from '../constants';

const CARDS = [
    { key: 'total', status: '', label: 'Total documents', icon: 'bi-files', tone: 'primary' },
    { key: 'ready', status: 'ready', label: 'Ready', icon: 'bi-check-circle', tone: 'success' },
    { key: 'processing', status: 'processing', label: 'Processing', icon: 'bi-arrow-repeat', tone: 'info' },
    { key: 'failed', status: 'failed', label: 'Failed', icon: 'bi-exclamation-triangle', tone: 'danger' },
];

function detail(key, stats) {
    if (key === 'total') return 'in this course';
    if (key === 'ready') return 'available to chat and practice';
    if (key === 'processing') return stats.queued > 0 ? `${stats.queued} waiting in the queue` : 'being read right now';
    return stats.failed > 0 ? 'need your attention' : 'nothing failed';
}

/** Counts for the whole course. Each card filters the list to its status. */
export default function DocumentStatsStrip({ stats, activeStatus, onSelect }) {
    return (
        <div className="row g-3" role="group" aria-label="Document status summary">
            {CARDS.map((card) => {
                const isActive = activeStatus === card.status && card.status !== '';
                const value = stats?.[card.key];
                const label = card.status ? DOCUMENT_STATUS[card.status].label : card.label;

                return (
                    <div key={card.key} className="col-6 col-lg-3">
                        <button
                            type="button"
                            className={`document-stat${isActive ? ' document-stat--active' : ''}`}
                            onClick={() => onSelect(card.status)}
                            aria-pressed={isActive}
                            disabled={!stats}
                        >
                            <span className="document-stat__body">
                                <span className="document-stat__label">{label}</span>
                                {stats ? (
                                    <span className="document-stat__value">{value}</span>
                                ) : (
                                    <span className="cm-skeleton" style={{ width: '2.5rem', height: '1.5rem' }} />
                                )}
                                {stats && <span className="document-stat__detail">{detail(card.key, stats)}</span>}
                            </span>
                            <span className={`icon-tile icon-tile--${card.tone === 'info' ? 'blue' : card.tone}`}>
                                <i className={`bi ${card.icon}`} aria-hidden="true" />
                            </span>
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
