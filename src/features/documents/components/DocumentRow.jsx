import DocumentStatusBadge from './DocumentStatusBadge';
import { SCANNED_PDF_HINT, getDocumentTypeLabel, isScannedPdfError } from '../constants';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';
import { formatFileSize } from '@/utils/formatFileSize';

/** One document: details, status and actions. Failed documents explain why and offer Retry. */
export default function DocumentRow({
    doc,
    onDownload,
    onRetry,
    onDelete,
    isDownloading,
    isRetrying,
}) {
    const isFailed = doc.status === 'failed';
    const uploadedAt = doc.uploaded_at ?? doc.created_at;

    return (
        <tr>
            <td style={{ minWidth: '16rem', maxWidth: '24rem' }}>
                <div className="d-flex align-items-start gap-3">
                    <span className={`icon-tile icon-tile--sm icon-tile--${isFailed ? 'pink' : 'primary'}`}>
                        <i className="bi bi-file-earmark-pdf" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <div className="fw-semibold text-dark text-truncate" title={doc.title}>
                            {doc.title}
                        </div>
                        <div className="text-xs text-secondary text-truncate" title={doc.original_filename}>
                            {doc.original_filename}
                        </div>

                        {isFailed && (
                            <div className="document-error mt-2" role="alert">
                                <div className="text-xs text-danger fw-semibold">
                                    {doc.processing_error || 'Processing failed.'}
                                </div>
                                {isScannedPdfError(doc.processing_error) && (
                                    <div className="text-xs text-secondary mt-1">{SCANNED_PDF_HINT}</div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </td>

            <td className="text-nowrap text-sm">{getDocumentTypeLabel(doc.document_type)}</td>
            <td className="text-sm">{doc.academic_year ?? '-'}</td>
            <td className="text-sm text-nowrap">{doc.page_count ? `${doc.page_count} pages` : '-'}</td>
            <td className="text-sm text-nowrap">{formatFileSize(doc.file_size_bytes)}</td>
            <td>
                <DocumentStatusBadge status={doc.status} />
            </td>
            <td className="text-sm text-nowrap text-secondary" title={formatDate(uploadedAt)}>
                {formatRelativeTime(uploadedAt)}
            </td>
            <td className="text-end text-nowrap">
                <div className="d-inline-flex align-items-center gap-1">
                    {isFailed && (
                        <button
                            type="button"
                            className="btn btn-sm btn-white"
                            onClick={() => onRetry(doc)}
                            disabled={isRetrying}
                        >
                            {isRetrying ? (
                                <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
                            ) : (
                                <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
                            )}
                            Retry
                        </button>
                    )}
                    <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => onDownload(doc)}
                        disabled={isDownloading}
                        aria-label={`Download ${doc.title}`}
                        title="Download"
                    >
                        {isDownloading ? (
                            <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                        ) : (
                            <i className="bi bi-download" aria-hidden="true" />
                        )}
                    </button>
                    <button
                        type="button"
                        className="btn btn-sm btn-ghost text-danger"
                        onClick={() => onDelete(doc)}
                        aria-label={`Delete ${doc.title}`}
                        title="Delete"
                    >
                        <i className="bi bi-trash3" aria-hidden="true" />
                    </button>
                </div>
            </td>
        </tr>
    );
}
