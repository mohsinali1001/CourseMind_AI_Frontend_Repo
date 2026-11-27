import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage } from '@/utils/getErrorMessage';
import JobsSummary, { formatRelativeAge } from '../components/JobsSummary';
import { useProcessingJobs } from '../hooks/useProcessingJobs';

function formatTimestamp(isoString) {
    if (!isoString) return '—';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function shortId(value) {
    if (!value) return '—';
    const str = String(value);
    return str.length > 12 ? `${str.slice(0, 8)}…` : str;
}

/**
 * AdminJobsPage - Background document processing queue monitor & recent failure log.
 * Backed by GET /admin/jobs with 30s auto-refresh while the tab is active.
 */
export default function AdminJobsPage() {
    const {
        queue,
        recentFailures,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useProcessingJobs();

    const oldestQueuedAt = queue?.oldest_queued_at;
    const oldestQueuedAge = formatRelativeAge(oldestQueuedAt);

    if (isError && !queue) {
        return (
            <div className="admin-jobs-page">
                <PageHeader
                    title="Processing Jobs"
                    description="Monitor background document processing queue depth, worker latency, and recent job failures."
                    breadcrumbs={[
                        { label: 'Admin Console', to: ROUTES.ADMIN },
                        { label: 'Processing Jobs' },
                    ]}
                />
                <ErrorState
                    title="Could not load processing jobs"
                    message={getErrorMessage(error, 'Unable to retrieve background job queue telemetry.')}
                    onRetry={refetch}
                    retryLabel="Retry"
                />
            </div>
        );
    }

    return (
        <div className="admin-jobs-page">
            <PageHeader
                title="Processing Jobs"
                description="Monitor background document processing queue depth, worker latency, and recent job failures."
                breadcrumbs={[
                    { label: 'Admin Console', to: ROUTES.ADMIN },
                    { label: 'Processing Jobs' },
                ]}
                actions={
                    <div className="admin-header-actions">
                        <span className="admin-jobs-refresh-pill" title="Polls automatically every 30 seconds while tab is active">
                            <span className="admin-jobs-refresh-pill__dot" aria-hidden="true" />
                            <span>Auto-refresh: 30s</span>
                        </span>
                        <button
                            type="button"
                            className="admin-btn-secondary"
                            onClick={() => refetch()}
                            disabled={isFetching}
                        >
                            <i
                                className={`bi bi-arrow-clockwise ${isFetching ? 'admin-spin' : ''}`}
                                aria-hidden="true"
                            />
                            <span>{isFetching ? 'Refreshing...' : 'Refresh'}</span>
                        </button>
                    </div>
                }
            />

            {/* 4-Column Queue Summary */}
            <JobsSummary queue={queue} isLoading={isLoading} />

            {/* Oldest Queued Job Banner */}
            {oldestQueuedAt && (
                <div className="admin-jobs-oldest-banner" role="status">
                    <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-clock-history text-primary" aria-hidden="true" />
                        <span className="fw-semibold text-dark">Oldest queued job:</span>
                        <span>{oldestQueuedAge || 'Pending'}</span>
                    </div>
                    <span className="text-muted text-xs">
                        Enqueued {formatTimestamp(oldestQueuedAt)}
                    </span>
                </div>
            )}

            {/* Recent Failures Section */}
            <div className="admin-panel-card">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                    <div>
                        <h3 className="admin-panel-card__title">Recent Processing Failures</h3>
                        <p className="text-secondary text-xs mb-0 mt-1">
                            Up to 20 most recent failed background jobs with retry counts and terminal error details.
                        </p>
                    </div>
                    <span className="badge badge-soft-neutral text-xs">
                        {recentFailures.length} {recentFailures.length === 1 ? 'failure' : 'failures'}
                    </span>
                </div>

                {isLoading ? (
                    <div className="d-flex flex-column gap-2 placeholder-glow" aria-busy="true">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="admin-list-row">
                                <span className="placeholder col-8 rounded" style={{ height: 18 }} />
                                <span className="placeholder col-2 rounded" style={{ height: 18 }} />
                            </div>
                        ))}
                    </div>
                ) : recentFailures.length === 0 ? (
                    <EmptyState
                        icon="bi-check-circle"
                        title="No recent processing failures"
                        message="All recent document processing jobs completed without terminal errors."
                    />
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="d-none d-lg-block table-responsive">
                            <table className="table align-middle mb-0 admin-jobs-table">
                                <thead>
                                    <tr>
                                        <th>Job Type</th>
                                        <th>Document / Course</th>
                                        <th>Attempts</th>
                                        <th>Last Error</th>
                                        <th>Updated</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentFailures.map((job) => (
                                        <tr key={job.id}>
                                            <td>
                                                <span className="badge badge-soft-danger text-xs">
                                                    {job.job_type || 'unknown'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="d-flex flex-column gap-1 text-xs">
                                                    <span title={job.document_id || undefined}>
                                                        <span className="text-muted">Doc:</span>{' '}
                                                        <code className="text-dark">{shortId(job.document_id)}</code>
                                                    </span>
                                                    <span title={job.course_id || undefined}>
                                                        <span className="text-muted">Course:</span>{' '}
                                                        <code className="text-dark">{shortId(job.course_id)}</code>
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="text-xs fw-semibold text-dark text-nowrap">
                                                {job.attempts ?? 0} / {job.max_attempts ?? 0}
                                            </td>
                                            <td className="admin-jobs-error-cell text-xs text-danger">
                                                {job.last_error || 'No error message recorded.'}
                                            </td>
                                            <td className="text-xs text-muted text-nowrap">
                                                {formatTimestamp(job.updated_at || job.created_at)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards (< 992px) */}
                        <div className="d-lg-none d-flex flex-column gap-3">
                            {recentFailures.map((job) => (
                                <div key={job.id} className="admin-jobs-mobile-card">
                                    <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                                        <span className="badge badge-soft-danger text-xs">
                                            {job.job_type || 'unknown'}
                                        </span>
                                        <span className="text-xs fw-semibold text-dark">
                                            Attempts: {job.attempts ?? 0} / {job.max_attempts ?? 0}
                                        </span>
                                    </div>
                                    <div className="admin-jobs-error-cell text-xs text-danger mb-2">
                                        {job.last_error || 'No error message recorded.'}
                                    </div>
                                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 text-xs text-muted">
                                        <span title={job.document_id || undefined}>
                                            Doc: <code>{shortId(job.document_id)}</code>
                                        </span>
                                        <span title={job.course_id || undefined}>
                                            Course: <code>{shortId(job.course_id)}</code>
                                        </span>
                                        <span>{formatTimestamp(job.updated_at || job.created_at)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
