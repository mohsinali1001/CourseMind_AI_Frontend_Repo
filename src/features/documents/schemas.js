import { z } from 'zod';
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from './constants';

const DOCUMENT_TYPE_VALUES = ['syllabus', 'lecture_material', 'past_paper'];

/**
 * Mirrors Backend/src/modules/documents/document.validation.js (uploadBodySchema).
 * Form values are strings; sanitizeUploadFields turns them into what the API expects.
 */
export const uploadFormSchema = z.object({
    document_type: z
        .string()
        .refine((value) => DOCUMENT_TYPE_VALUES.includes(value), 'Choose a document type'),
    title: z.string().trim().max(200, 'Title must be at most 200 characters'),
    academic_year: z
        .string()
        .trim()
        .refine(
            (value) => value === '' || (/^\d{4}$/.test(value) && value >= 1900 && value <= 2200),
            'Enter a year between 1900 and 2200'
        ),
});

/** Only documented fields; empty optional fields are left out (the backend rejects unknown ones). */
export function sanitizeUploadFields(values) {
    const fields = { document_type: values.document_type };
    const title = values.title?.trim();
    const year = values.academic_year?.trim();
    if (title) fields.title = title;
    if (year) fields.academic_year = year;
    return fields;
}

/** Client checks before upload. Returns an error message, or null when the file is fine. */
export function validatePdfFile(file) {
    if (!file) return 'Choose a PDF to upload.';
    const looksLikePdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!looksLikePdf) return 'Only PDF files are supported.';
    if (file.size === 0) return 'This file is empty.';
    if (file.size > MAX_UPLOAD_BYTES) return `This file is too large. PDF files can be up to ${MAX_UPLOAD_MB} MB.`;
    return null;
}

/** "Lecture 4 notes.pdf" -> "Lecture 4 notes" (used as the title placeholder). */
export const titleFromFilename = (name = '') => name.replace(/\.pdf$/i, '').slice(0, 200);
