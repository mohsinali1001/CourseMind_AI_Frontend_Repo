import { useQuery } from '@tanstack/react-query';
import { COURSE_QUERY_KEYS } from './useCourses';
import { getCourseDashboard } from '../services/courseDashboard.service';

/**
 * useCourseDashboard - Fetches aggregated course readiness metrics
 * (coverage, mastery, study plan progress, practice performance, and topic details).
 *
 * @param {string} courseId
 */
export function useCourseDashboard(courseId) {
    return useQuery({
        queryKey: COURSE_QUERY_KEYS.dashboard(courseId),
        queryFn: () => getCourseDashboard(courseId),
        enabled: Boolean(courseId),
        staleTime: 30_000,
    });
}

export default useCourseDashboard;
