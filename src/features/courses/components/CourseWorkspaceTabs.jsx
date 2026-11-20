import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { COURSE_TABS } from '@/constants/courseTabs';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { useDocumentCount } from '@/features/documents/hooks/useDocumentCount';

/**
 * CourseWorkspaceTabs - One real route per study tool.
 * The active tab comes from the URL, so refresh and the browser back button both work.
 */
export default function CourseWorkspaceTabs({ courseId }) {
    const navRef = useRef(null);
    const { count: documentCount } = useDocumentCount(courseId);

    // Keep the active tab visible on narrow screens after load or navigation.
    useEffect(() => {
        const active = navRef.current?.querySelector('[aria-current="page"]');
        active?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
    });

    return (
        <nav ref={navRef} className="workspace-tabs mb-4" aria-label="Course workspace">
            {COURSE_TABS.map((tab) => (
                <NavLink
                    key={tab.id}
                    to={coursePath(courseId, tab.path)}
                    className={({ isActive }) =>
                        `workspace-tab${isActive ? ' workspace-tab--active' : ''}`
                    }
                >
                    <i className={`bi ${tab.icon}`} aria-hidden="true" />
                    <span>{tab.label}</span>
                    {tab.id === COURSE_TAB.DOCUMENTS && documentCount > 0 && (
                        <span className="badge badge-soft-primary rounded-pill text-xs px-2">
                            {documentCount}
                            <span className="visually-hidden"> documents</span>
                        </span>
                    )}
                </NavLink>
            ))}
        </nav>
    );
}
