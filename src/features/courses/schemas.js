import { z } from 'zod';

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
});

/**
 * Sanitizes form data before dispatching to the backend API,
 * ensuring empty strings are converted to null as expected by nullableText validator.
 *
 * @param {object} data
 * @returns {object} sanitized payload
 */
export function sanitizeCoursePayload(data) {
    const payload = {
        title: data.title ? data.title.trim() : '',
        course_code: data.course_code?.trim() ? data.course_code.trim() : null,
        semester: data.semester?.trim() ? data.semester.trim() : null,
        description: data.description?.trim() ? data.description.trim() : null,
    };

    return payload;
}
