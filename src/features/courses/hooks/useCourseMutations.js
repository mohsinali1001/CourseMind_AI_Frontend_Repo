import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { courseService } from '../services/course.service';
import { COURSE_QUERY_KEYS } from './useCourses';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * Hook to create a new course.
 */
export function useCreateCourse(options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload) => courseService.createCourse(payload),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: COURSE_QUERY_KEYS.all });
            toast.success('Course created successfully');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            const message = getErrorMessage(error, 'Failed to create course');
            toast.error(message);
            options.onError?.(error, variables, context);
        },
    });
}

/**
 * Hook to update an existing course.
 */
export function useUpdateCourse(options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, changes }) => courseService.updateCourse(id, changes),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: COURSE_QUERY_KEYS.all });
            queryClient.invalidateQueries({ queryKey: COURSE_QUERY_KEYS.detail(variables.id) });
            toast.success('Course updated successfully');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            const message = getErrorMessage(error, 'Failed to update course');
            toast.error(message);
            options.onError?.(error, variables, context);
        },
    });
}

/**
 * Hook to delete a course.
 */
export function useDeleteCourse(options = {}) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id) => courseService.deleteCourse(id),
        onSuccess: (data, variables, context) => {
            queryClient.invalidateQueries({ queryKey: COURSE_QUERY_KEYS.all });
            queryClient.removeQueries({ queryKey: COURSE_QUERY_KEYS.detail(variables) });
            toast.success('Course deleted successfully');
            options.onSuccess?.(data, variables, context);
        },
        onError: (error, variables, context) => {
            const message = getErrorMessage(error, 'Failed to delete course');
            toast.error(message);
            options.onError?.(error, variables, context);
        },
    });
}
