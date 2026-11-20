import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { documentService } from '../services/document.service';
import { documentKeys } from './documentKeys';
import { getErrorMessage, getErrorStatus } from '@/utils/getErrorMessage';

const isCanceled = (error) => error?.code === 'ERR_CANCELED';

/** Upload a PDF. The modal passes onProgress and an AbortSignal for the cancel button. */
export function useUploadDocument(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ file, fields, onProgress, signal }) =>
            documentService.upload(courseId, { file, fields }, { onProgress, signal }),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: documentKeys.course(courseId) });
            toast.success('Document uploaded. Processing will start shortly.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            if (!isCanceled(error)) toast.error(getErrorMessage(error, 'Upload failed. Please try again.'));
            options.onError?.(error, variables, context);
        },
    });
}

/** Retry a failed document (it goes back to queued). */
export function useRetryDocument(courseId) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => documentService.retry(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: documentKeys.course(courseId) });
            toast.success('Back in the queue. Processing will restart shortly.');
        },
        onError: (error) => {
            // 409 means the status already changed; refresh so the row shows the truth.
            if (getErrorStatus(error) === 409) {
                queryClient.invalidateQueries({ queryKey: documentKeys.course(courseId) });
            }
            toast.error(getErrorMessage(error, 'Could not retry this document.'));
        },
    });
}

export function useDeleteDocument(courseId, options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => documentService.remove(id),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: documentKeys.course(courseId) });
            toast.success('Document deleted.');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            const status = getErrorStatus(error);
            if (status === 404) queryClient.invalidateQueries({ queryKey: documentKeys.course(courseId) });
            const message =
                status === 409
                    ? 'This document is still being processed. Try again in a moment.'
                    : getErrorMessage(error, 'Could not delete this document.');
            toast.error(message);
            options.onError?.(error, variables, context);
        },
    });
}

/**
 * Download opens the PDF in a new tab. The signed link lives 60 s, so it is fetched on
 * click, used straight away and never stored. The tab is opened inside the click so
 * browsers do not block it as a pop-up, then pointed at the link when it arrives.
 */
export function useDownloadDocument() {
    const mutation = useMutation({
        mutationFn: async ({ id, tab }) => {
            try {
                const { url } = await documentService.getDownloadUrl(id);
                if (tab && !tab.closed) {
                    tab.location.href = url;
                } else if (!window.open(url, '_blank', 'noopener')) {
                    window.location.assign(url);
                }
            } catch (error) {
                if (tab && !tab.closed) tab.close();
                throw error;
            }
        },
        onError: (error) => toast.error(getErrorMessage(error, 'Could not open this document.')),
    });

    const download = (id) => {
        const tab = window.open('', '_blank');
        if (tab) tab.opener = null;
        mutation.mutate({ id, tab });
    };

    return {
        download,
        isPending: mutation.isPending,
        downloadingId: mutation.isPending ? mutation.variables?.id : null,
    };
}
