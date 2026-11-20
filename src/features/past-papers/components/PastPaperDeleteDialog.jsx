import ConfirmDialog from '@/components/shared/ConfirmDialog';

/**
 * Confirmation dialog for question deletion.
 */
export default function PastPaperDeleteDialog({ show, onHide, question, onConfirm, isLoading }) {
    const preview = question?.question_number
        ? `${question.question_number}: ${question.question_text?.slice(0, 60)}…`
        : question?.question_text?.slice(0, 60) + '…';

    return (
        <ConfirmDialog
            show={show}
            onHide={onHide}
            onConfirm={onConfirm}
            title="Delete Question?"
            message="Are you sure you want to delete this past-paper question? This action cannot be undone."
            itemTitle={preview}
            confirmText="Delete Question"
            cancelText="Cancel"
            confirmVariant="danger"
            isLoading={isLoading}
        />
    );
}
