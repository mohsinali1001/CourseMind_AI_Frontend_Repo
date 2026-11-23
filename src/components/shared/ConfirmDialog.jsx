import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

/**
 * Reusable confirmation dialog for destructive actions (e.g. course deletion).
 */
export default function ConfirmDialog({
    show,
    onHide,
    onConfirm,
    title = 'Confirm Action',
    message = 'Are you sure you want to proceed? This action cannot be undone.',
    itemTitle,
    confirmText = 'Delete',
    cancelText = 'Cancel',
    confirmVariant = 'danger',
    isLoading = false,
    confirmDisabled = false,
    children,
}) {
    return (
        <Modal
            show={show}
            onHide={isLoading ? undefined : onHide}
            centered
            backdrop={isLoading ? 'static' : true}
            keyboard={!isLoading}
            closeButton={!isLoading}
            size="sm"
        >
            <div className="text-center py-2">
                <div
                    className="badge-soft-danger rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: 56, height: 56 }}
                >
                    <i className="bi bi-exclamation-triangle fs-3 text-danger" aria-hidden="true" />
                </div>
                <h3 className="h5 fw-bold text-dark mb-2">{title}</h3>
                <p className="text-secondary text-sm mb-3">
                    {message}
                </p>
                {itemTitle && (
                    <div className="p-2.5 rounded-3 bg-light border text-dark fw-semibold text-sm mb-3 text-truncate">
                        {itemTitle}
                    </div>
                )}
                {children}
                <div className="d-flex align-items-center justify-content-center gap-2 pt-2">
                    <Button
                        variant="white"
                        size="sm"
                        onClick={onHide}
                        disabled={isLoading}
                        className="px-3 py-2"
                    >
                        {cancelText}
                    </Button>
                    <Button
                        variant={confirmVariant}
                        size="sm"
                        onClick={onConfirm}
                        isLoading={isLoading}
                        disabled={confirmDisabled || isLoading}
                        loadingText="Deleting..."
                        className="px-3 py-2"
                    >
                        {confirmText}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
