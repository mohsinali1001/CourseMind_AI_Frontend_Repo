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
 * Daily study hours field.
 * Range: 0.5 to 12.0 hours per day (default 2 hours).
 * Stored as numeric in database and validated strictly by backend.
 */
const hoursPerDayField = z.preprocess(
    (val) => {
        if (val === '' || val === null || val === undefined) return 2;
        const num = Number(val);
        return Number.isNaN(num) ? val : num;
    },
    z
        .number({ invalid_type_error: 'Daily study time must be a number' })
        .min(0.5, 'Daily study time must be at least 0.5 hours (30 minutes)')
        .max(12, 'Daily study time cannot exceed 12 hours')
);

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
    hours_per_day: hoursPerDayField,
});

/**
 * Sanitizes form data before dispatching to the backend API.
 * - Empty strings become null for nullable fields (course_code, semester, description, exam_date).
 * - For create mode (!isEdit): sends hours_per_day as a validated number (defaults to 2).
 * - For edit mode (isEdit): sends hours_per_day ONLY if it has changed from the original course value.
 * - The backend uses strict schemas and rejects unknown or invalid fields, so only valid fields are sent.
 *
 * @param {object} data Form values
 * @param {object} [options]
 * @param {boolean} [options.isEdit=false] Whether this is a PATCH update
 * @param {object} [options.originalCourse=null] Existing course data to diff against
 * @returns {object} sanitized payload
 */
export function sanitizeCoursePayload(data, { isEdit = false, originalCourse = null } = {}) {
    const payload = {
        title: data.title ? data.title.trim() : '',
        course_code: data.course_code?.trim() ? data.course_code.trim() : null,
        semester: data.semester?.trim() ? data.semester.trim() : null,
        description: data.description?.trim() ? data.description.trim() : null,
        exam_date: data.exam_date?.trim() ? data.exam_date.trim() : null,
    };

    const rawHours = data.hours_per_day;
    const hours = rawHours !== '' && rawHours !== null && rawHours !== undefined ? Number(rawHours) : 2;

    if (!Number.isNaN(hours) && hours >= 0.5 && hours <= 12) {
        if (!isEdit) {
            payload.hours_per_day = hours;
        } else {
            const originalHours =
                originalCourse?.hours_per_day != null ? Number(originalCourse.hours_per_day) : 2;
            // Only send hours_per_day in PATCH if changed
            if (hours !== originalHours) {
                payload.hours_per_day = hours;
            }
        }
    }

    return payload;
}
