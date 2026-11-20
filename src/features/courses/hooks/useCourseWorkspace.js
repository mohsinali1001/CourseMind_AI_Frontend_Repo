import { useOutletContext } from 'react-router-dom';

/**
 * Data shared by CourseWorkspaceLayout with every tab page rendered in its <Outlet />.
 *
 * @returns {{ course: object, openEdit: () => void }}
 */
export function useCourseWorkspace() {
    return useOutletContext();
}

export default useCourseWorkspace;
