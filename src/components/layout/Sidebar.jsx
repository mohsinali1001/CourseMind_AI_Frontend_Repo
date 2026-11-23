import { useMemo, useState } from 'react';
import { NavLink, useLocation, useMatch, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { getNavigationGroups } from '@/constants/navigation';
import { getInitials } from '@/utils/getInitials';
import { ROLES } from '@/constants/roles';
import BrandLogo from '@/components/shared/BrandLogo';
import CoursePicker from '@/components/shared/CoursePicker';
import UserProfileModal from '@/features/auth/components/UserProfileModal';
import { COURSE_TAB, coursePath, isCourseTab } from '@/constants/routes';

export default function Sidebar({
    isCollapsed = false,
    onToggleCollapse,
    onNavigate,
    isMobile = false,
}) {
    const { user } = useAuth();
    const { logout, isPending: isLoggingOut } = useLogout();
    const location = useLocation();
    const navigate = useNavigate();
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);

    const hasAvatar = Boolean(user?.avatar_url && failedAvatarUrl !== user?.avatar_url);

    // Inside a course workspace the sidebar offers a course switcher that keeps the current tab.
    const courseMatch = useMatch('/courses/:courseId/*');
    const activeCourseId = courseMatch?.params.courseId ?? null;
    const currentTabSegment = courseMatch?.params['*']?.split('/')[0];
    const currentTab = isCourseTab(currentTabSegment) ? currentTabSegment : COURSE_TAB.OVERVIEW;
    const showCoursePicker = Boolean(activeCourseId) && (!isCollapsed || isMobile);

    const handleCourseSwitch = (nextCourseId) => {
        if (!nextCourseId || nextCourseId === activeCourseId) return;
        navigate(coursePath(nextCourseId, currentTab));
        onNavigate?.();
    };

    const groups = useMemo(() => getNavigationGroups(user?.role), [user?.role]);

    const isItemActive = (path) => {
        if (path === '/dashboard' || path === '/admin') {
            return location.pathname === path;
        }
        return location.pathname.startsWith(path);
    };

    const handleLinkClick = () => {
        if (onNavigate) {
            onNavigate();
        }
    };

    return (
        <aside
            className={`app-sidebar d-flex flex-column justify-content-between ${isCollapsed && !isMobile ? 'app-sidebar--collapsed' : ''
                }`}
            aria-label="Main Navigation"
        >
            {/* Top Branding Section */}
            <div className="app-sidebar__header d-flex align-items-center justify-content-between px-3 py-3 border-bottom border-slate-100">
                <div className="d-flex align-items-center gap-2 overflow-hidden">
                    <BrandLogo
                        variant={isCollapsed && !isMobile ? 'emblem' : 'full'}
                        height={isCollapsed && !isMobile ? 32 : 30}
                        to="/dashboard"
                    />
                </div>

                {/* Desktop Collapse Toggle Button */}
                {!isMobile && onToggleCollapse && (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        className="btn btn-sm btn-ghost p-1 rounded-2 text-secondary d-none d-lg-flex align-items-center justify-content-center"
                        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    >
                        <i
                            className={`bi ${isCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'} fs-6`}
                            aria-hidden="true"
                        />
                    </button>
                )}
            </div>

            {/* Navigation Body */}
            <div className="app-sidebar__nav flex-grow-1 overflow-y-auto px-2 py-3">
                {showCoursePicker && (
                    <div className="app-sidebar__group mb-3 px-1">
                        <div className="app-sidebar__group-title label-sm px-2 mb-2 text-muted user-select-none">
                            CURRENT COURSE
                        </div>
                        <CoursePicker
                            value={activeCourseId}
                            onChange={handleCourseSwitch}
                            className="px-1"
                        />
                    </div>
                )}

                {groups.map(({ group, items }) => (
                    <div key={group} className="app-sidebar__group mb-3">
                        {/* Group Title (hidden when collapsed on desktop) */}
                        {(!isCollapsed || isMobile) && (
                            <div className="app-sidebar__group-title label-sm px-3 mb-2 text-muted user-select-none">
                                {group}
                            </div>
                        )}

                        <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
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
                                                className={`app-sidebar__link w-100 btn text-start d-flex align-items-center rounded-3 border-0 ${
                                                    isCollapsed && !isMobile
                                                        ? 'justify-content-center px-2 py-2'
                                                        : 'justify-content-between px-3 py-2'
                                                }`}
                                                title={isCollapsed && !isMobile ? item.label : undefined}
                                                aria-label={item.label}
                                            >
                                                <div className="d-flex align-items-center gap-3 overflow-hidden">
                                                    <i
                                                        className={`bi ${item.icon} app-sidebar__icon fs-6 flex-shrink-0 text-secondary`}
                                                        aria-hidden="true"
                                                    />
                                                    {(!isCollapsed || isMobile) && (
                                                        <span className="app-sidebar__label text-sm fw-medium text-secondary text-truncate">
                                                            {item.label}
                                                        </span>
                                                    )}
                                                </div>
                                            </button>
                                        </li>
                                    );
                                }

                                return (
                                    <li key={item.id}>
                                        <NavLink
                                            to={item.path}
                                            onClick={handleLinkClick}
                                            className={`app-sidebar__link d-flex align-items-center rounded-3 text-decoration-none ${isActive ? 'app-sidebar__link--active' : ''
                                                } ${isCollapsed && !isMobile
                                                    ? 'justify-content-center px-2 py-2'
                                                    : 'justify-content-between px-3 py-2'
                                                }`}
                                            title={isCollapsed && !isMobile ? item.label : undefined}
                                            aria-current={isActive ? 'page' : undefined}
                                        >
                                            <div className="d-flex align-items-center gap-3 overflow-hidden">
                                                <i
                                                    className={`bi ${item.icon} app-sidebar__icon fs-6 flex-shrink-0`}
                                                    aria-hidden="true"
                                                />
                                                {(!isCollapsed || isMobile) && (
                                                    <span className="app-sidebar__label text-sm fw-medium text-truncate">
                                                        {item.label}
                                                    </span>
                                                )}
                                            </div>

                                            {(!isCollapsed || isMobile) && item.badge && (
                                                <span className="badge badge-soft-primary px-2 py-0 text-xs">
                                                    {item.badge}
                                                </span>
                                            )}
                                        </NavLink>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>

            {/* Bottom User Profile Section */}
            <div className="app-sidebar__footer p-3 border-top border-slate-100 bg-white">
                <div
                    className={`d-flex align-items-center ${isCollapsed && !isMobile ? 'justify-content-center' : 'justify-content-between'
                        }`}
                >
                    <div className="d-flex align-items-center gap-2 overflow-hidden">
                        {hasAvatar ? (
                            <img
                                src={user.avatar_url}
                                alt={user.full_name || 'User'}
                                className="rounded-circle shadow-sm object-fit-cover flex-shrink-0"
                                style={{ width: 36, height: 36 }}
                                onError={() => setFailedAvatarUrl(user?.avatar_url)}
                            />
                        ) : (
                            <div
                                className="avatar-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold text-white text-xs rounded-circle shadow-sm"
                                style={{
                                    width: 36,
                                    height: 36,
                                    background: 'linear-gradient(135deg, #0077fe, #6366f1)',
                                }}
                                title={user?.full_name || 'User'}
                            >
                                {getInitials(user?.full_name)}
                            </div>
                        )}

                        {(!isCollapsed || isMobile) && (
                            <div className="overflow-hidden">
                                <div className="text-xs fw-bold text-dark text-truncate">
                                    {user?.full_name || 'Student'}
                                </div>
                                <div className="text-muted text-xs text-truncate">
                                    {user?.role === ROLES.ADMIN ? 'Administrator' : 'Student'}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quick Logout Button */}
                    {(!isCollapsed || isMobile) && (
                        <button
                            type="button"
                            onClick={() => logout()}
                            disabled={isLoggingOut}
                            className="btn btn-sm btn-ghost p-1 text-secondary hover:text-danger rounded-2"
                            title="Log out"
                            aria-label="Log out"
                        >
                            <i
                                className={`bi ${isLoggingOut ? 'bi-hourglass-split' : 'bi-box-arrow-right'} fs-6`}
                                aria-hidden="true"
                            />
                        </button>
                    )}
                </div>
            </div>

            {/* Profile & Account Settings Modal */}
            <UserProfileModal
                show={isProfileModalOpen}
                onHide={() => setIsProfileModalOpen(false)}
            />
        </aside>
    );
}
