import { useId } from 'react';
import { useCourses } from '@/features/courses/hooks/useCourses';

/**
 * Select box listing the student's courses (A to Z).
 * Used by the sidebar to switch course, and by dashboard shortcuts in later stages.
 *
 * The backend caps one page at 50 courses, so only the first 50 are listed.
 * The current course is always shown, even when it is beyond that page.
 */
export default function CoursePicker({
    value = '',
    onChange,
    label,
    placeholder = 'Select a course',
    size = 'sm',
    disabled = false,
    className = '',
    id,
}) {
    const autoId = useId();
    const selectId = id || `course-picker-${autoId}`;
    const { courses, isLoading, isError, refetch } = useCourses({
        page: 1,
        limit: 50,
        sort_by: 'title',
        order: 'asc',
    });

    const hasValue = Boolean(value);
    const valueInList = courses.some((course) => course.id === value);
    const isEmpty = !isLoading && !isError && courses.length === 0;

    let statusText = null;
    if (isLoading) statusText = 'Loading courses...';
    else if (isError) statusText = 'Could not load courses';
    else if (isEmpty) statusText = 'No courses yet';

    return (
        <div className={`course-picker ${className}`.trim()}>
            {label && (
                <label htmlFor={selectId} className="form-label label-sm mb-1">
                    {label}
                </label>
            )}

            <select
                id={selectId}
                className={`form-select ${size ? `form-select-${size}` : ''}`.trim()}
                value={hasValue ? value : ''}
                onChange={(event) => onChange?.(event.target.value)}
                disabled={disabled || isLoading || isEmpty}
                aria-label={label ? undefined : 'Select course'}
            >
                {(!hasValue || statusText) && (
                    <option value="" disabled={hasValue}>
                        {statusText || placeholder}
                    </option>
                )}

                {hasValue && !valueInList && !isLoading && (
                    <option value={value}>Current course</option>
                )}

                {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                        {course.course_code ? `${course.course_code} - ` : ''}
                        {course.title}
                    </option>
                ))}
            </select>

            {isError && (
                <button
                    type="button"
                    className="btn btn-link btn-sm p-0 mt-1 text-xs"
                    onClick={() => refetch()}
                >
                    Try again
                </button>
            )}
        </div>
    );
}
