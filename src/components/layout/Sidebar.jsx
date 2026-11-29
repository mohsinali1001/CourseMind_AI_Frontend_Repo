import { useMemo, useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useMatch, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { useCourses } from '@/features/courses/hooks/useCourses';
import { getNavigationGroups, getStudyToolLinks } from '@/constants/navigation';
import { getInitials } from '@/utils/getInitials';
import { ROLES } from '@/constants/roles';
import BrandLogo from '@/components/shared/BrandLogo';
import CoursePicker from '@/components/shared/CoursePicker';
import UserProfileModal from '@/features/auth/components/UserProfileModal';
import { COURSE_TAB, ROUTES, coursePath, isCourseTab } from '@/constants/routes';

const LAST_COURSE_STORAGE_KEY = 'coursemind.lastSelectedCourseId';

export default function Sidebar({
    isCollapsed = false,
    onToggleCollapse,
    onNavigate,
    onCloseMobile,
    isMobile = false,
}) {
    const { user } = useAuth();
    const { logout, isPending: isLoggingOut } = useLogout();
    const location = useLocation();
    const navigate = useNavigate();
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);

    const isAdmin = user?.role === ROLES.ADMIN;

    const { courses = [], isLoading: isCoursesLoading } = useCourses(
        {
            page: 1,
            limit: 50,
            sort_by: 'title',
            order: 'asc',
        },
        { enabled: Boolean(user) && !isAdmin }
    );

    const [lastSelectedCourseId, setLastSelectedCourseId] = useState(() => {
        if (typeof window === 'undefined') return '';
        try {
            return localStorage.getItem(LAST_COURSE_STORAGE_KEY) || '';
        } catch {
            return '';
        }
    });

    const hasAvatar = Boolean(user?.avatar_url && failedAvatarUrl !== user?.avatar_url);

    const courseMatch = useMatch('/courses/:courseId/*');
    const urlCourseId = courseMatch?.params.courseId ?? null;
    const currentTabSegment = courseMatch?.params['*']?.split('/')[0];
    const currentTab = isCourseTab(currentTabSegment) ? currentTabSegment : COURSE_TAB.OVERVIEW;

    // Sync lastSelectedCourseId when visiting a course route
    useEffect(() => {
        if (!isAdmin && urlCourseId && urlCourseId !== lastSelectedCourseId) {
            setLastSelectedCourseId(urlCourseId);
            try {
                localStorage.setItem(LAST_COURSE_STORAGE_KEY, urlCourseId);
            } catch {
                // ignore storage errors
            }
        }
    }, [isAdmin, urlCourseId, lastSelectedCourseId]);

    // Determine effective selectedCourseId: URL courseId -> stored valid course -> first course
    const selectedCourseId = useMemo(() => {
        if (urlCourseId) return urlCourseId;
        if (courses.length === 0) return null;
        if (lastSelectedCourseId && courses.some((c) => c.id === lastSelectedCourseId)) {
            return lastSelectedCourseId;
        }
        return courses[0]?.id || null;
    }, [urlCourseId, courses, lastSelectedCourseId]);

    const handleCourseSwitch = (nextCourseId) => {
        if (!nextCourseId) return;
        setLastSelectedCourseId(nextCourseId);
        try {
            localStorage.setItem(LAST_COURSE_STORAGE_KEY, nextCourseId);
        } catch {
            // ignore
        }
        if (urlCourseId) {
            if (nextCourseId !== urlCourseId) {
                navigate(coursePath(nextCourseId, currentTab));
                onNavigate?.();
            }
        }
    };

    const groups = useMemo(() => getNavigationGroups(user?.role), [user?.role]);
    const studyToolLinks = useMemo(
        () => (isAdmin ? [] : getStudyToolLinks(selectedCourseId)),
        [isAdmin, selectedCourseId]
    );

    const mainGroup = isAdmin ? null : groups.find((g) => g.group === 'MAIN');
    const adminGroup = groups.find((g) => g.group === 'ADMIN');
    const accountGroup = groups.find((g) => g.group === 'ACCOUNT');

    const isItemActive = (path) => {
        if (path === ROUTES.DASHBOARD || path === ROUTES.ADMIN || path === ROUTES.COURSES) {
            return location.pathname === path;
        }
        return location.pathname === path || location.pathname.startsWith(`${path}/`);
    };

    const collapsedDesktop = isCollapsed && !isMobile;

    const renderNavItems = (items) => (
        <ul className="app-sidebar__list">
            {items.map((item) => {
                const isActive = isItemActive(item.path);

                if (item.path === '#profile') {
                    return (
                        <li key={item.id}>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsProfileModalOpen(true);
                                    onNavigate?.();
                                }}
                                className="app-sidebar__link"
                                title={collapsedDesktop ? item.label : undefined}
                                aria-label={item.label}
                            >
                                <span className="app-sidebar__link-main">
                                    <i
                                        className={`bi ${item.icon} app-sidebar__icon`}
                                        aria-hidden="true"
                                    />
                                    {!collapsedDesktop && (
                                        <span className="app-sidebar__label">{item.label}</span>
                                    )}
                                </span>
                            </button>
                        </li>
                    );
                }

                const showCourseCount =
                    item.id === 'courses' && !collapsedDesktop && courses.length > 0;

                const isExactOnly =
                    item.path === ROUTES.COURSES ||
                    item.path === ROUTES.ADMIN ||
                    item.path === ROUTES.DASHBOARD;

                return (
                    <li key={item.id}>
                        <NavLink
                            to={item.path}
                            end={isExactOnly}
                            onClick={() => onNavigate?.()}
                            className={() => `app-sidebar__link ${isActive ? 'app-sidebar__link--active' : ''}`}
                            title={collapsedDesktop ? item.label : undefined}
                            aria-current={isActive ? 'page' : undefined}
                        >
                            <span className="app-sidebar__link-main">
                                <i
                                    className={`bi ${item.icon} app-sidebar__icon`}
                                    aria-hidden="true"
                                />
                                {!collapsedDesktop && (
                                    <span className="app-sidebar__label">{item.label}</span>
                                )}
                            </span>

                            {showCourseCount && (
                                <span className="app-sidebar__count-pill">{courses.length}</span>
                            )}
                        </NavLink>
                    </li>
                );
            })}
        </ul>
    );

    return (
        <aside
            className={`app-sidebar ${collapsedDesktop ? 'app-sidebar--collapsed' : ''}`}
            aria-label="Sidebar"
        >
            {/* 1. Pinned Top Brand Header */}
            <div className="app-sidebar__header">
                <div className="d-flex align-items-center overflow-hidden min-w-0">
                    <BrandLogo
                        variant={collapsedDesktop ? 'emblem' : 'full'}
                        height={collapsedDesktop ? 32 : 30}
                        to={isAdmin ? ROUTES.ADMIN : ROUTES.DASHBOARD}
                    />
                </div>

                {isMobile && onCloseMobile ? (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        className="app-sidebar__drawer-close"
                        aria-label="Close navigation menu"
                    >
                        <i className="bi bi-x-lg fs-5" aria-hidden="true" />
                    </button>
                ) : !isMobile && onToggleCollapse ? (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        className="app-sidebar__collapse-btn d-none d-lg-inline-flex"
                        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        aria-expanded={!isCollapsed}
                        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        <i
                            className={`bi ${isCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}
                            aria-hidden="true"
                        />
                    </button>
                ) : null}
            </div>

            {/* 2. Scrollable Navigation Body */}
            <nav aria-label="Primary navigation" className="app-sidebar__nav">
                {/* Section A: CURRENT COURSE (Students only) */}
                {!isAdmin && !collapsedDesktop && (
                    <div className="app-sidebar__group app-sidebar__course-section">
                        <div className="app-sidebar__group-title">CURRENT COURSE</div>
                        {!isCoursesLoading && courses.length === 0 ? (
                            <div className="px-2 py-2 rounded-3 bg-light border border-light-subtle text-xs">
                                <p className="text-secondary mb-1.5" style={{ fontSize: '12px' }}>
                                    No courses created yet.
                                </p>
                                <Link
                                    to={ROUTES.COURSES}
                                    onClick={() => onNavigate?.()}
                                    className="fw-semibold text-primary text-decoration-none d-inline-flex align-items-center gap-1"
                                    style={{ fontSize: '12.5px' }}
                                >
                                    <i className="bi bi-plus-circle" aria-hidden="true" />
                                    <span>Create your first course</span>
                                </Link>
                            </div>
                        ) : (
                            <CoursePicker
                                value={selectedCourseId || ''}
                                onChange={handleCourseSwitch}
                                className="px-1"
                            />
                        )}
                    </div>
                )}

                {/* Section B: MAIN (Students only) */}
                {!isAdmin && mainGroup && (
                    <div className="app-sidebar__group">
                        {!collapsedDesktop && (
                            <div className="app-sidebar__group-title">MAIN</div>
                        )}
                        {renderNavItems(mainGroup.items)}
                    </div>
                )}

                {/* Section C: STUDY TOOLS (Students only) */}
                {!isAdmin && selectedCourseId && studyToolLinks.length > 0 && (
                    <div className="app-sidebar__group">
                        {!collapsedDesktop && (
                            <div className="app-sidebar__group-title">STUDY TOOLS</div>
                        )}
                        {renderNavItems(studyToolLinks)}
                    </div>
                )}

                {/* Section D: ADMINISTRATION (Admin Role Only) */}
                {adminGroup && adminGroup.items.length > 0 && (
                    <div className="app-sidebar__group">
                        {!collapsedDesktop && (
                            <div className="app-sidebar__group-title">ADMINISTRATION</div>
                        )}
                        {renderNavItems(adminGroup.items)}
                    </div>
                )}

                {/* Section E: ACCOUNT */}
                {accountGroup && (
                    <div className="app-sidebar__group">
                        {!collapsedDesktop && (
                            <div className="app-sidebar__group-title">ACCOUNT</div>
                        )}
                        {renderNavItems(accountGroup.items)}
                    </div>
                )}
            </nav>

            {/* 3. Pinned Bottom User Profile Footer */}
            <div className="app-sidebar__footer">
                <div
                    className={`d-flex align-items-center ${
                        collapsedDesktop ? 'justify-content-center' : 'justify-content-between'
                    }`}
                    style={{ gap: 10 }}
                >
                    <div
                        className="d-flex align-items-center min-w-0 overflow-hidden"
                        style={{ gap: 10, flex: collapsedDesktop ? '0 0 auto' : '1 1 0%' }}
                    >
                        <div className="sidebar-user-avatar">
                            {hasAvatar ? (
                                <img
                                    src={user.avatar_url}
                                    alt={user.full_name || 'User'}
                                    onError={() => setFailedAvatarUrl(user?.avatar_url)}
                                />
                            ) : (
                                <div
                                    className="avatar-circle w-100 h-100 d-flex align-items-center justify-content-center fw-bold text-white text-xs"
                                    style={{
                                        background: 'linear-gradient(135deg, #0077fe, #6366f1)',
                                    }}
                                    title={user?.full_name || 'User'}
                                >
                                    {getInitials(user?.full_name)}
                                </div>
                            )}
                        </div>

                        {!collapsedDesktop && (
                            <div className="min-w-0 flex-grow-1 overflow-hidden">
                                <div
                                    className="fw-semibold text-truncate"
                                    title={user?.full_name || 'Student'}
                                    style={{ fontSize: '13.5px', color: '#11152D', lineHeight: 1.3 }}
                                >
                                    {user?.full_name || 'Student'}
                                </div>
                                <div
                                    className="text-truncate"
                                    style={{ fontSize: '11.5px', color: '#626A80', lineHeight: 1.25 }}
                                >
                                    {isAdmin ? 'Administrator' : 'Student'}
                                </div>
                            </div>
                        )}
                    </div>

                    {!collapsedDesktop && (
                        <button
                            type="button"
                            onClick={() => logout()}
                            disabled={isLoggingOut}
                            className="app-sidebar__signout-btn"
                            title="Sign out"
                            aria-label="Sign out"
                        >
                            <i
                                className={`bi ${isLoggingOut ? 'bi-hourglass-split' : 'bi-box-arrow-right'} fs-6`}
                                aria-hidden="true"
                            />
                        </button>
                    )}
                </div>
            </div>

            <UserProfileModal
                show={isProfileModalOpen}
                onHide={() => setIsProfileModalOpen(false)}
            />
        </aside>
    );
}
