import { useState } from 'react';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import { useDeleteAccount } from '../hooks/useDeleteAccount';

/**
 * DeleteAccountSection - Destructive danger-zone section inside UserProfileModal.
 * Prompts user with a strict confirmation dialog requiring exact 'DELETE' keyword.
 */
export default function DeleteAccountSection({ onDeleted }) {
    const [showConfirm, setShowConfirm] = useState(false);
    const [confirmText, setConfirmText] = useState('');

    const deleteMutation = useDeleteAccount({
        onSuccess: () => {
            setShowConfirm(false);
            setConfirmText('');
            onDeleted?.();
        },
    });

    const isMatch = confirmText.trim() === 'DELETE';

    const handleOpen = () => {
        setConfirmText('');
        setShowConfirm(true);
    };

    const handleClose = () => {
        if (deleteMutation.isPending) return;
        setShowConfirm(false);
        setConfirmText('');
    };

    const handleExecuteDelete = async () => {
        if (!isMatch || deleteMutation.isPending) return;
        deleteMutation.mutate();
    };

    return (
        <div className="danger-zone-section">
            <div className="danger-zone-card">
                <div className="danger-zone-card__info">
                    <h4 className="danger-zone-card__title">
                        <i className="bi bi-exclamation-octagon-fill flex-shrink-0" aria-hidden="true" />
                        <span>Delete Account</span>
                    </h4>
                    <p className="danger-zone-card__desc">
                        Permanently remove your account, profile, course files, and all learning history. This action cannot be undone.
                    </p>
                </div>
                <button
                    type="button"
                    className="danger-zone-card__btn"
                    onClick={handleOpen}
                >
                    <i className="bi bi-trash3" aria-hidden="true" />
                    <span>Delete Account...</span>
                </button>
            </div>

            <ConfirmDialog
                show={showConfirm}
                onHide={handleClose}
                onConfirm={handleExecuteDelete}
                title="Delete Account"
                message="This action cannot be undone. All course materials, syllabus notes, practice history, and progress will be permanently erased."
                confirmText="Permanently Delete"
                cancelText="Cancel"
                confirmVariant="danger"
                isLoading={deleteMutation.isPending}
                confirmDisabled={!isMatch}
            >
                <div className="text-start py-2">
                    <label
                        htmlFor="delete-confirm-input"
                        className="form-label text-xs fw-semibold text-dark mb-1 d-block"
                    >
                        To confirm, type <span className="font-monospace text-danger fw-bold">DELETE</span> below:
                    </label>
                    <input
                        id="delete-confirm-input"
                        type="text"
                        className="form-control form-control-sm font-monospace text-xs"
                        placeholder="DELETE"
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                        disabled={deleteMutation.isPending}
                        autoComplete="off"
                    />
                    <div className="form-text text-2xs mt-1">
                        {isMatch ? (
                            <span className="text-success fw-semibold d-inline-flex align-items-center gap-1">
                                <i className="bi bi-check-circle-fill" />
                                <span>Confirmation keyword matched.</span>
                            </span>
                        ) : (
                            <span className="text-muted">
                                Please enter DELETE to enable account deletion.
                            </span>
                        )}
                    </div>
                </div>
            </ConfirmDialog>
        </div>
    );
}
