import { Link, useMatches, useParams } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import { getCourseTab } from '@/constants/courseTabs';
import { COURSE_TAB, coursePath } from '@/constants/routes';

/**
 * Temporary screen for a tab whose feature has not shipped yet.
 * The tab is read from the route's `handle: { tab }` (see app/router.jsx).
 * When a stage ships, its route points to the real page and this file is no longer used for it.
 */
export default function CourseToolPlaceholderPage() {
    const { courseId } = useParams();
    const matches = useMatches();
    const tab = getCourseTab(matches.at(-1)?.handle?.tab);

    return (
        <EmptyState
            icon={tab?.icon ?? 'bi-hourglass-split'}
            iconVariant={tab?.iconVariant ?? 'primary'}
            title={tab ? `${tab.title} is coming soon` : 'Coming soon'}
            description={tab?.description ?? 'This part of the workspace is being built.'}
            action={
                <Link to={coursePath(courseId, COURSE_TAB.OVERVIEW)} className="btn btn-white btn-sm">
                    <i className="bi bi-arrow-left me-2" aria-hidden="true" />
                    Back to overview
                </Link>
            }
        />
    );
}
