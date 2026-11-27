import { useState } from 'react';
import { Link } from 'react-router-dom';
import DocumentStatusBadge from './DocumentStatusBadge';
import ExtractionRetryDialog from './ExtractionRetryDialog';
import {
    SCANNED_PDF_HINT,
    getDocumentTypeLabel,
    isExtractionEligible,
    isScannedPdfError,
} from '../constants';
import { useRetryExtraction } from '../hooks/useDocumentMutations';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';
import { formatFileSize } from '@/utils/formatFileSize';
import { getAiErrorMessage } from '@/utils/aiErrors';

/**
 * One document row: details, status, extraction links, and actions.
 * Supports:
 * - Direct navigation to Syllabus or Past Papers for ready extracted documents.
 * - Re-run AI extraction for eligible ready syllabus and past-paper documents.
 * - Standard download, retry for failed documents, and deletion.
 */
export default function DocumentRow({
    doc,
    onDownload,
    onRetry,
    onDelete,
    isDownloading,
    isRetrying,
    isQuotaExhausted = false,
}) {
    const [isRetryDialogOpen, setIsRetryDialogOpen] = useState(false);
    const [dialogError, setDialogError] = useState(null);

    const isFailed = doc.status === 'failed';
    const isReady = doc.status === 'ready';
    const isSyllabus = doc.document_type === 'syllabus';
    const isPastPaper = doc.document_type === 'past_paper';
    const isEligibleForRetry = isExtractionEligible(doc);
    const uploadedAt = doc.uploaded_at ?? doc.created_at;

    const retryExtractionMutation = useRetryExtraction(doc.course_id, {
        onSuccess: () => {
            setIsRetryDialogOpen(false);
            setDialogError(null);
        },
        onError: (err) => {
            setDialogError(getAiErrorMessage(err) || 'Failed to re-run extraction.');
        },
    });

    const handleConfirmRetry = async () => {
        setDialogError(null);
        try {
            await retryExtractionMutation.mutateAsync(doc.id);
        } catch {
            // Error feedback handled via mutation toast and dialogError state
        }
    };

    return (
        <>
            <tr>
                <td style={{ minWidth: '16rem', maxWidth: '24rem' }}>
                    <div className="d-flex align-items-start gap-3">
                        <span
                            className={`icon-tile icon-tile--sm icon-tile--${
                                isFailed ? 'pink' : isReady && isEligibleForRetry ? 'primary' : 'primary'
                            }`}
                        >
                            <i className="bi bi-file-earmark-pdf" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <div className="fw-semibold text-dark text-truncate" title={doc.title}>
                                {doc.title}
                            </div>
                            <div className="text-xs text-secondary text-truncate" title={doc.original_filename}>
                                {doc.original_filename}
                            </div>

                            {/* View in Syllabus link for ready syllabus documents */}
                            {isReady && isSyllabus && doc.course_id && (
                                <div className="mt-1">
                                    <Link
                                        to={coursePath(doc.course_id, COURSE_TAB.SYLLABUS)}
                                        className="text-xs text-primary fw-semibold d-inline-flex align-items-center gap-1 text-decoration-none"
                                        title="View extracted syllabus topics"
                                    >
                                        <span>View in Syllabus</span>
                                        <i className="bi bi-arrow-right text-2xs" aria-hidden="true" />
                                    </Link>
                                </div>
                            )}

                            {/* View in Past Papers link for ready past-paper documents */}
                            {isReady && isPastPaper && doc.course_id && (
                                <div className="mt-1">
                                    <Link
                                        to={coursePath(doc.course_id, COURSE_TAB.PAST_PAPERS)}
                                        className="text-xs text-primary fw-semibold d-inline-flex align-items-center gap-1 text-decoration-none"
                                        title="View extracted questions in Past Papers"
                                    >
                                        <span>View in Past Papers</span>
                                        <i className="bi bi-arrow-right text-2xs" aria-hidden="true" />
                                    </Link>
                                </div>
                            )}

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
                        {/* Re-run AI extraction action (Ready syllabus & past papers only) */}
                        {isEligibleForRetry && (
                            <span
                                className="d-inline-block"
                                title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                            >
                                <button
                                    type="button"
                                    className="btn btn-sm btn-white d-inline-flex align-items-center gap-1 text-dark"
                                    onClick={() => {
                                        setDialogError(null);
                                        setIsRetryDialogOpen(true);
                                    }}
                                    disabled={retryExtractionMutation.isPending || isQuotaExhausted}
                                    title={isQuotaExhausted ? 'Daily AI request limit reached' : 'Re-run AI extraction'}
                                >
                                    {retryExtractionMutation.isPending ? (
                                        <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                                    ) : (
                                        <i className="bi bi-arrow-repeat text-secondary" aria-hidden="true" />
                                    )}
                                    <span>Re-run</span>
                                </button>
                            </span>
                        )}

                        {/* Standard retry for failed documents */}
                        {isFailed && (
                            <span
                                className="d-inline-block"
                                title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                            >
                                <button
                                    type="button"
                                    className="btn btn-sm btn-white"
                                    onClick={() => onRetry(doc)}
                                    disabled={isRetrying || isQuotaExhausted}
                                    title={isQuotaExhausted ? 'Daily AI request limit reached' : 'Retry document processing'}
                                >
                                    {isRetrying ? (
                                        <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
                                    ) : (
                                        <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
                                    )}
                                    Retry
                                </button>
                            </span>
                        )}

                        {/* Download document */}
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

                        {/* Delete document */}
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

            {/* Confirmation Dialog for Extraction Retry */}
            {isRetryDialogOpen && (
                <ExtractionRetryDialog
                    show={isRetryDialogOpen}
                    onHide={() => {
                        if (!retryExtractionMutation.isPending) {
                            setIsRetryDialogOpen(false);
                            setDialogError(null);
                        }
                    }}
                    onConfirm={handleConfirmRetry}
                    doc={doc}
                    isLoading={retryExtractionMutation.isPending}
                    error={dialogError}
                    isQuotaExhausted={isQuotaExhausted}
                />
            )}
        </>
    );
}
