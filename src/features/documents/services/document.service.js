import { apiClient, unwrap, unwrapList } from '@/services/apiClient';

// A 25 MB upload on a slow connection can outlast the default 20 s client timeout.
const UPLOAD_TIMEOUT_MS = 5 * 60_000;

/**
 * Document Service - Axios calls only.
 * Endpoints correspond to Backend/src/modules/documents/document.routes.js
 */
export const documentService = {
    /** @returns {Promise<{ items: object[], meta: object }>} */
    async list(courseId, params = {}) {
        const query = {};
        if (params.page) query.page = params.page;
        if (params.limit) query.limit = params.limit;
        if (params.search?.trim()) query.search = params.search.trim();
        if (params.document_type) query.document_type = params.document_type;
        if (params.status) query.status = params.status;

        const response = await apiClient.get(`/courses/${courseId}/documents`, { params: query });
        return unwrapList(response);
    },

    async getById(id) {
        return unwrap(await apiClient.get(`/documents/${id}`));
    },

    /**
     * Multipart upload. Content-Type is not set on purpose: the browser adds the boundary.
     * @param {string} courseId
     * @param {{ file: File, fields: object }} input  fields: document_type, title?, academic_year?
     * @param {{ onProgress?: (percent: number) => void, signal?: AbortSignal }} [options]
     */
    async upload(courseId, { file, fields }, { onProgress, signal } = {}) {
        const body = new FormData();
        Object.entries(fields).forEach(([key, value]) => body.append(key, value));
        body.append('file', file); // the field name must be "file"

        const response = await apiClient.post(`/courses/${courseId}/documents`, body, {
            timeout: UPLOAD_TIMEOUT_MS,
            signal,
            onUploadProgress: (event) => {
                if (!event.total) return;
                onProgress?.(Math.min(100, Math.round((event.loaded / event.total) * 100)));
            },
        });
        return unwrap(response);
    },

    /** @returns {Promise<{ url: string, expires_in: number }>} The URL lives 60 s. Never store it. */
    async getDownloadUrl(id) {
        return unwrap(await apiClient.get(`/documents/${id}/download`));
    },

    /** Only valid for failed documents (409 otherwise). Returns 202 with the document, queued again. */
    async retry(id) {
        return unwrap(await apiClient.post(`/documents/${id}/retry`));
    },

    /**
     * Re-run extraction for a ready syllabus or past-paper document.
     * Allowed only for documents with status === 'ready' and type in ['syllabus', 'past_paper'].
     * Returns 202 with { document_id, job_type, status: 'queued' }.
     * Ineligible requests return HTTP 409 (or 400).
     */
    async retryExtraction(id) {
        return unwrap(await apiClient.post(`/documents/${id}/extraction/retry`));
    },

    /** @returns {Promise<{ id: string }>} 409 while the document is being processed. */
    async remove(id) {
        return unwrap(await apiClient.delete(`/documents/${id}`));
    },
};

export default documentService;
