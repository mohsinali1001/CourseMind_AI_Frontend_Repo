import { z } from 'zod';
import { isDateOnlyFormat, isRealDateString } from '@/utils/examDate';

/**
 * Exam date field. Mirrors Backend/src/modules/courses/course.validation.js:
 * YYYY-MM-DD and a real calendar date. An empty value means "no exam date".
 */
const examDateField = z
    .string()
    .trim()
    .refine((value) => value === '' || isDateOnlyFormat(value), 'Use the YYYY-MM-DD format')
    .refine(
        (value) => value === '' || !isDateOnlyFormat(value) || isRealDateString(value),
        'Enter a real calendar date'
    )
    .optional();

/**
 * Validation schema for Course Creation and Editing.
 * Matches backend validation rules in Backend/src/modules/courses/course.validation.js
 */
export const courseFormSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, 'Course title is required')
        .max(200, 'Course title must be at most 200 characters'),
    course_code: z
        .string()
        .trim()
        .max(50, 'Course code must be at most 50 characters')
        .optional()
        .or(z.literal('')),
    semester: z
        .string()
        .trim()
        .max(50, 'Semester must be at most 50 characters')
        .optional()
        .or(z.literal('')),
    description: z
        .string()
        .trim()
        .max(2000, 'Description must be at most 2000 characters')
        .optional()
        .or(z.literal('')),
    exam_date: examDateField,
});

/**
 * Sanitizes form data before dispatching to the backend API.
 * Empty strings become null (the backend clears the field on null). The backend
 * rejects unknown fields, so only documented fields are sent.
 *
 * @param {object} data
 * @returns {object} sanitized payload
 */
export function sanitizeCoursePayload(data) {
    return {
        title: data.title ? data.title.trim() : '',
        course_code: data.course_code?.trim() ? data.course_code.trim() : null,
        semester: data.semester?.trim() ? data.semester.trim() : null,
        description: data.description?.trim() ? data.description.trim() : null,
        exam_date: data.exam_date?.trim() ? data.exam_date.trim() : null,
    };
}
