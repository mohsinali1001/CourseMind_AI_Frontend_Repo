import ConfirmDialog from '@/components/shared/ConfirmDialog';

/**
 * Confirmation dialog for topic deletion.
 * Warns the user that child topics will become top-level after deletion.
 */
export default function TopicDeleteDialog({ show, onHide, topic, onConfirm, isLoading }) {
    return (
        <ConfirmDialog
            show={show}
            onHide={onHide}
            onConfirm={onConfirm}
            title="Delete Topic"
            message="Are you sure you want to delete this topic? Any direct child topics will become top-level topics. This action cannot be undone."
            itemTitle={topic?.title}
            confirmText="Delete Topic"
            cancelText="Cancel"
            confirmVariant="danger"
            isLoading={isLoading}
        />
    );
}
