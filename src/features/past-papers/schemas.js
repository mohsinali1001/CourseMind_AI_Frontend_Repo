import { z } from 'zod';
import { QUESTION_TYPES, REVIEW_STATUSES } from './constants';

export const questionFormSchema = z.object({
    document_id: z.string().uuid('Please select a past-paper document'),

    question_text: z
        .string()
        .trim()
        .min(1, 'Question text is required')
        .max(5000, 'Question text must be at most 5000 characters'),

    question_number: z
        .string()
        .trim()
        .max(40, 'Question number must be at most 40 characters')
        .optional()
        .or(z.literal('')),

    question_type: z
        .enum([
            QUESTION_TYPES.SHORT,
            QUESTION_TYPES.LONG,
            QUESTION_TYPES.MCQ,
            QUESTION_TYPES.NUMERICAL,
            QUESTION_TYPES.UNKNOWN,
        ])
        .default(QUESTION_TYPES.UNKNOWN),

    marks: z
        .preprocess(
            (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
            z.number().min(0, 'Marks cannot be negative').max(1000, 'Marks must be at most 1000').nullable()
        )
        .optional(),

    paper_year: z
        .preprocess(
            (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
            z.number().int().min(1900, 'Year must be at least 1900').max(2200, 'Year must be at most 2200').nullable()
        )
        .optional(),

    page_number: z
        .preprocess(
            (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
            z.number().int().min(1, 'Page number must be at least 1').nullable()
        )
        .optional(),

    review_status: z
        .enum([REVIEW_STATUSES.PENDING, REVIEW_STATUSES.REVIEWED, REVIEW_STATUSES.REJECTED])
        .default(REVIEW_STATUSES.PENDING),
});

/**
 * Normalizes form data into the exact strict payload required by the backend.
 * Drops keys that should not be sent (e.g. review_status on create).
 */
export function sanitizeCreatePayload(data) {
    const payload = {
        document_id: data.document_id,
        question_text: data.question_text.trim(),
    };

    if (data.question_number && data.question_number.trim()) {
        payload.question_number = data.question_number.trim();
    } else {
        payload.question_number = null;
    }

    if (data.question_type) {
        payload.question_type = data.question_type;
    }

    if (data.marks !== null && data.marks !== undefined && data.marks !== '') {
        payload.marks = Number(data.marks);
    }

    if (data.paper_year !== null && data.paper_year !== undefined && data.paper_year !== '') {
        payload.paper_year = Number(data.paper_year);
    }

    if (data.page_number !== null && data.page_number !== undefined && data.page_number !== '') {
        payload.page_number = Number(data.page_number);
    }

    return payload;
}

/**
 * Normalizes form data into the exact strict payload required for PATCH /past-questions/:id.
 */
export function sanitizeUpdatePayload(data) {
    const payload = {
        question_text: data.question_text.trim(),
        question_type: data.question_type || QUESTION_TYPES.UNKNOWN,
    };

    if (data.question_number && data.question_number.trim()) {
        payload.question_number = data.question_number.trim();
    } else {
        payload.question_number = null;
    }

    if (data.marks !== null && data.marks !== undefined && data.marks !== '') {
        payload.marks = Number(data.marks);
    } else {
        payload.marks = null;
    }

    if (data.paper_year !== null && data.paper_year !== undefined && data.paper_year !== '') {
        payload.paper_year = Number(data.paper_year);
    } else {
        payload.paper_year = null;
    }

    if (data.page_number !== null && data.page_number !== undefined && data.page_number !== '') {
        payload.page_number = Number(data.page_number);
    } else {
        payload.page_number = null;
    }

    if (data.review_status) {
        payload.review_status = data.review_status;
    }

    return payload;
}
