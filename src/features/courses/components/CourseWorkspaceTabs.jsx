import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { COURSE_TABS } from '@/constants/courseTabs';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { useDocumentCount } from '@/features/documents/hooks/useDocumentCount';

/**
 * CourseWorkspaceTabs - Elevated scrollable tab bar for course study tools.
 * Shows a compact course context pill on non-overview tabs at >= 1200px.
 */
export default function CourseWorkspaceTabs({ courseId, course = null, isOverviewTab = true }) {
    const navRef = useRef(null);
    const { pathname } = useLocation();
    const { count: documentCount } = useDocumentCount(courseId);

    // Center the active tab horizontally without triggering vertical page scroll.
    useEffect(() => {
        const navEl = navRef.current;
        if (!navEl) return;
        const activeEl = navEl.querySelector('[aria-current="page"]');
        if (!activeEl) return;
        const targetLeft =
            activeEl.offsetLeft - navEl.clientWidth / 2 + activeEl.clientWidth / 2;
        navEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }, [pathname]);

    const courseContextLabel = course?.course_code || course?.title || '';

    return (
        <div className="workspace-tabs-bar">
            <nav ref={navRef} className="workspace-tabs-nav" aria-label="Course workspace">
                {COURSE_TABS.map((tab) => (
                    <NavLink
                        key={tab.id}
                        to={coursePath(courseId, tab.path)}
                        className={({ isActive }) =>
                            `workspace-tab-link${isActive ? ' active' : ''}`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <i className={`bi ${tab.icon}`} aria-hidden="true" />
                                <span>{tab.label}</span>
                                {tab.id === COURSE_TAB.DOCUMENTS && documentCount > 0 && (
                                    <span
                                        className={`workspace-tab-count${isActive ? ' is-active' : ''}`}
                                    >
                                        {documentCount}
                                        <span className="visually-hidden"> documents</span>
                                    </span>
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {!isOverviewTab && courseContextLabel && (
                <div
                    className="workspace-tabs-course-pill"
                    title={course?.title || courseContextLabel}
                >
                    <i className="bi bi-book text-primary flex-shrink-0" aria-hidden="true" />
                    <span className="text-truncate">{courseContextLabel}</span>
                </div>
            )}
        </div>
    );
}
