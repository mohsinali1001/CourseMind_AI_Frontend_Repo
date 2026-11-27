import { useState } from 'react';
import { Modal } from 'react-bootstrap';

/**
 * Confirmation modal for suspending a student account with an optional 1-500 char reason.
 */
export default function SuspendUserModal({ user, onClose, onConfirm, isPending = false }) {
    const [reason, setReason] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user?.id || isPending) return;
        await onConfirm?.({ userId: user.id, reason });
    };

    return (
        <Modal
            show={Boolean(user)}
            onHide={isPending ? undefined : onClose}
            onExited={() => setReason('')}
            centered
            dialogClassName="admin-suspend-modal-dialog"
            contentClassName="admin-suspend-modal-content"
            aria-labelledby="suspend-user-modal-title"
        >
            <form onSubmit={handleSubmit}>
                <div className="admin-suspend-modal__header">
                    <div className="d-flex align-items-center gap-3 min-w-0">
                        <span className="admin-suspend-modal__icon" aria-hidden="true">
                            <i className="bi bi-shield-exclamation" />
                        </span>
                        <div className="min-w-0">
                            <h2 id="suspend-user-modal-title" className="admin-suspend-modal__title">
                                Suspend Account
                            </h2>
                            <p className="admin-suspend-modal__subtitle text-truncate">
                                {user?.full_name || 'Student'}
                                {user?.email ? ` · ${user.email}` : ''}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="admin-suspend-modal__close"
                        aria-label="Close suspend account modal"
                        disabled={isPending}
                        onClick={onClose}
                    >
                        <i className="bi bi-x-lg" aria-hidden="true" />
                    </button>
                </div>

                <div className="admin-suspend-modal__body">
                    <div className="admin-suspend-modal__caution" role="note">
                        <i className="bi bi-exclamation-triangle-fill flex-shrink-0" style={{ marginTop: 2 }} aria-hidden="true" />
                        <span>
                            Suspending this account blocks access to CourseMind AI until restored by an administrator.
                        </span>
                    </div>

                    <div>
                        <div className="d-flex align-items-center justify-content-between mb-1.5">
                            <label htmlFor="suspend-reason-textarea" className="admin-suspend-modal__label">
                                SUSPENSION REASON (OPTIONAL)
                            </label>
                            <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                                {reason.length}/500
                            </span>
                        </div>
                        <textarea
                            id="suspend-reason-textarea"
                            rows={3}
                            maxLength={500}
                            className="form-control admin-suspend-modal__textarea"
                            placeholder="Enter an administrative reason or audit note (up to 500 characters)..."
                            value={reason}
                            disabled={isPending}
                            onChange={(e) => setReason(e.target.value)}
                        />
                    </div>
                </div>

                <div className="admin-suspend-modal__footer">
                    <button
                        type="button"
                        className="admin-suspend-modal__cancel"
                        disabled={isPending}
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="admin-suspend-modal__submit"
                        disabled={isPending}
                    >
                        {isPending ? (
                            <>
                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                <span>Suspending...</span>
                            </>
                        ) : (
                            <>
                                <i className="bi bi-lock-fill" aria-hidden="true" />
                                <span>Suspend Account</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
