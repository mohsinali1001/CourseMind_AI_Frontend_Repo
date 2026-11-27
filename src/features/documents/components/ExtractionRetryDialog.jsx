import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { EXTRACTION_RETRY_MESSAGE } from '../constants';

/**
 * ExtractionRetryDialog - Confirmation dialog for re-running extraction
 * on ready syllabus or past-paper documents.
 *
 * Clearly communicates that unreviewed AI items will be replaced,
 * while reviewed and manually created items are preserved.
 *
 * @param {object} props
 * @param {boolean} props.show
 * @param {() => void} props.onHide
 * @param {() => void} props.onConfirm
 * @param {object} [props.doc]
 * @param {boolean} [props.isLoading=false]
 * @param {string|null} [props.error=null]
 */
export default function ExtractionRetryDialog({
    show,
    onHide,
    onConfirm,
    doc,
    isLoading = false,
    error = null,
    isQuotaExhausted = false,
}) {
    const isSyllabus = doc?.document_type === 'syllabus';
    const docTitle = doc?.title || doc?.original_filename || 'Course Document';

    return (
        <Modal
            show={show}
            onHide={isLoading ? undefined : onHide}
            centered
            backdrop={isLoading ? 'static' : true}
            keyboard={!isLoading}
            closeButton={!isLoading}
            size="md"
        >
            <div className="p-1">
                {/* Header with visual icon and title */}
                <div className="d-flex align-items-start gap-3 mb-3">
                    <div
                        className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                            width: 44,
                            height: 44,
                            background: 'rgba(0, 119, 254, 0.1)',
                            color: '#0077fe',
                        }}
                        aria-hidden="true"
                    >
                        <i className="bi bi-stars fs-4" />
                    </div>
                    <div className="min-w-0 flex-grow-1">
                        <h3 className="h5 fw-bold text-dark mb-1">Re-run AI Extraction?</h3>
                        <p className="text-secondary text-xs mb-0 text-truncate" title={docTitle}>
                            {docTitle}
                        </p>
                    </div>
                </div>

                {/* Inline Error alert if error occurs */}
                {error && (
                    <div
                        className="alert alert-danger d-flex align-items-start gap-2 py-2 px-3 text-xs mb-3"
                        role="alert"
                    >
                        <i className="bi bi-exclamation-triangle-fill mt-0.5" aria-hidden="true" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Descriptive Explanation */}
                <p className="text-secondary text-sm mb-3" style={{ lineHeight: 1.55 }}>
                    CourseMind AI will process this document again to extract{' '}
                    {isSyllabus ? 'syllabus topics' : 'past-paper questions'}.
                </p>

                {/* Non-destructive sync Callout Box */}
                <div className="p-3 rounded-3 bg-light border border-light-subtle text-xs text-secondary mb-4">
                    <strong className="text-dark d-block mb-1">
                        <i className="bi bi-shield-check text-primary me-1" aria-hidden="true" />
                        Non-destructive sync
                    </strong>
                    <span>{EXTRACTION_RETRY_MESSAGE}</span>
                </div>

                {/* Actions */}
                <div className="d-flex align-items-center justify-content-end gap-2 pt-2 border-top border-light-subtle">
                    <Button
                        type="button"
                        variant="white"
                        size="sm"
                        onClick={onHide}
                        disabled={isLoading}
                        className="px-3 py-2"
                    >
                        Cancel
                    </Button>
                    <span
                        className="d-inline-block"
                        title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                    >
                        <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={onConfirm}
                            isLoading={isLoading}
                            disabled={isLoading || isQuotaExhausted}
                            loadingText="Queuing..."
                            leftIcon={<i className="bi bi-arrow-repeat" aria-hidden="true" />}
                            className="px-3 py-2"
                        >
                            Re-run Extraction
                        </Button>
                    </span>
                </div>
            </div>
        </Modal>
    );
}
