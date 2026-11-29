import { useState, useRef, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLogout } from '@/features/auth/hooks/useLogout';
import UserProfileModal from '@/features/auth/components/UserProfileModal';
import BrandLogo from '@/components/shared/BrandLogo';
import AiQuotaBadge from '@/components/shared/AiQuotaBadge';
import { getInitials } from '@/utils/getInitials';
import NotificationBell from '@/features/notifications/components/NotificationBell';
import { ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

export default function Navbar({ isMobileNavOpen = false, onOpenMobileDrawer }) {
    const { user } = useAuth();
    const { logout, isPending: isLoggingOut } = useLogout();
    const location = useLocation();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
    const dropdownRef = useRef(null);

    const isAdmin = user?.role === ROLES.ADMIN;
    const homeRoute = isAdmin ? ROUTES.ADMIN : ROUTES.DASHBOARD;
    const hasAvatar = Boolean(user?.avatar_url && failedAvatarUrl !== user?.avatar_url);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const pageTitle = (() => {
        const path = location.pathname;
        if (path === ROUTES.DASHBOARD) return 'Dashboard';
        if (path === ROUTES.COURSES) return 'My Courses';
        if (path.startsWith('/courses/')) return 'Course Workspace';
        if (path === ROUTES.ADMIN) return 'Admin Overview';
        if (path === ROUTES.ADMIN_USERS) return 'User Directory';
        if (path === ROUTES.ADMIN_COURSES) return 'Course Inventory';
        if (path === ROUTES.ADMIN_JOBS) return 'Processing Jobs';
        if (path === ROUTES.ADMIN_MODELS) return 'Global ML Models';
        return 'Workspace';
    })();

    return (
        <header className="app-navbar sticky-top d-flex align-items-center justify-content-between px-3 px-lg-4">
            {/* Left: Mobile Hamburger + Compact BrandLogo | Desktop Page Context */}
            <div className="d-flex align-items-center gap-2 gap-lg-3 min-w-0">
                <button
                    type="button"
                    onClick={onOpenMobileDrawer}
                    className="app-navbar__hamburger d-lg-none"
                    aria-label="Open navigation menu"
                    aria-expanded={isMobileNavOpen}
                    aria-controls="mobile-nav-drawer"
                >
                    <i className="bi bi-list fs-4" aria-hidden="true" />
                </button>

                {/* Mobile Compact BrandLogo */}
                <div className="d-lg-none d-flex align-items-center min-w-0">
                    <div className="app-navbar__brand-full">
                        <BrandLogo variant="full" height={28} to={homeRoute} />
                    </div>
                    <div className="app-navbar__brand-emblem">
                        <BrandLogo variant="emblem" height={30} to={homeRoute} />
                    </div>
                </div>

                {/* Desktop Page Title */}
                <div className="d-none d-lg-flex align-items-center gap-2 min-w-0">
                    <span className="fw-bold text-dark fs-6 tracking-tight mb-0 text-truncate">
                        {pageTitle}
                    </span>
                    <span className="text-muted">•</span>
                    <span className="badge badge-soft-neutral text-xs">
                        {isAdmin ? 'System Administration' : 'Academic Workspace'}
                    </span>
                </div>
            </div>

            {/* Right: Notification Bell & User Account Menu */}
            <div className="d-flex align-items-center flex-shrink-0" style={{ gap: 8 }}>
                {isAdmin && (
                    <span className="badge badge-soft-violet rounded-pill px-2.5 py-1 text-xs d-none d-md-inline-flex align-items-center gap-1">
                        <i className="bi bi-shield-fill text-purple" aria-hidden="true" />
                        <span>Administrator</span>
                    </span>
                )}

                {user && !isAdmin && (
                    <AiQuotaBadge compact className="d-none d-sm-inline-flex" />
                )}

                {user && !isAdmin && <NotificationBell />}

                <div className="position-relative" ref={dropdownRef}>
                    <button
                        type="button"
                        onClick={() => setDropdownOpen((prev) => !prev)}
                        className="btn btn-ghost p-1 rounded-pill d-flex align-items-center gap-2 border-0 shadow-none text-dark"
                        aria-expanded={dropdownOpen}
                        aria-haspopup="true"
                        aria-label="Open account profile"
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
                                >
                                    {getInitials(user?.full_name)}
                                </div>
                            )}
                        </div>

                        <span className="text-xs fw-semibold d-none d-md-inline text-truncate" style={{ maxWidth: 120 }}>
                            {user?.full_name || 'Student'}
                        </span>

                        <i className="bi bi-chevron-down text-muted text-xs d-none d-md-inline" aria-hidden="true" />
                    </button>

                    {dropdownOpen && (
                        <div
                            className="app-user-dropdown position-absolute"
                            role="menu"
                        >
                            <div className="app-user-dropdown__header">
                                {hasAvatar ? (
                                    <img
                                        src={user.avatar_url}
                                        alt={user.full_name || 'User'}
                                        className="rounded-circle border shadow-2xs object-fit-cover flex-shrink-0"
                                        style={{ width: 38, height: 38 }}
                                        onError={() => setFailedAvatarUrl(user?.avatar_url)}
                                    />
                                ) : (
                                    <div
                                        className="avatar-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold text-white text-xs rounded-circle shadow-sm"
                                        style={{
                                            width: 38,
                                            height: 38,
                                            background: 'linear-gradient(135deg, #0077fe, #6366f1)',
                                        }}
                                    >
                                        {getInitials(user?.full_name)}
                                    </div>
                                )}
                                <div className="app-user-dropdown__identity">
                                    <div className="app-user-dropdown__name">
                                        {user?.full_name || (isAdmin ? 'Administrator' : 'Student')}
                                    </div>
                                    <div className="app-user-dropdown__email">
                                        {user?.email || ''}
                                    </div>
                                    <span
                                        className={`badge app-user-dropdown__role ${
                                            isAdmin ? 'badge-soft-violet' : 'badge-soft-primary'
                                        }`}
                                    >
                                        {isAdmin ? 'Administrator' : 'Student'}
                                    </span>
                                </div>
                            </div>

                            {isAdmin ? (
                                <>
                                    <Link
                                        to={ROUTES.ADMIN}
                                        onClick={() => setDropdownOpen(false)}
                                        className={`app-user-dropdown__item ${
                                            location.pathname === ROUTES.ADMIN ? 'is-active' : ''
                                        }`}
                                        role="menuitem"
                                    >
                                        <i className="bi bi-speedometer2" aria-hidden="true" />
                                        <span>Admin Dashboard</span>
                                    </Link>
                                    <Link
                                        to={ROUTES.ADMIN_USERS}
                                        onClick={() => setDropdownOpen(false)}
                                        className={`app-user-dropdown__item ${
                                            location.pathname.startsWith(ROUTES.ADMIN_USERS) ? 'is-active' : ''
                                        }`}
                                        role="menuitem"
                                    >
                                        <i className="bi bi-people" aria-hidden="true" />
                                        <span>Manage Users</span>
                                    </Link>
                                    <Link
                                        to={ROUTES.ADMIN_COURSES}
                                        onClick={() => setDropdownOpen(false)}
                                        className={`app-user-dropdown__item ${
                                            location.pathname.startsWith(ROUTES.ADMIN_COURSES) ? 'is-active' : ''
                                        }`}
                                        role="menuitem"
                                    >
                                        <i className="bi bi-collection" aria-hidden="true" />
                                        <span>All Courses</span>
                                    </Link>
                                    <Link
                                        to={ROUTES.ADMIN_JOBS}
                                        onClick={() => setDropdownOpen(false)}
                                        className={`app-user-dropdown__item ${
                                            location.pathname.startsWith(ROUTES.ADMIN_JOBS) ? 'is-active' : ''
                                        }`}
                                        role="menuitem"
                                    >
                                        <i className="bi bi-cpu" aria-hidden="true" />
                                        <span>Processing Jobs</span>
                                    </Link>
                                    <Link
                                        to={ROUTES.ADMIN_MODELS}
                                        onClick={() => setDropdownOpen(false)}
                                        className={`app-user-dropdown__item ${
                                            location.pathname.startsWith(ROUTES.ADMIN_MODELS) ? 'is-active' : ''
                                        }`}
                                        role="menuitem"
                                    >
                                        <i className="bi bi-diagram-3" aria-hidden="true" />
                                        <span>Global Models</span>
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to={ROUTES.DASHBOARD}
                                        onClick={() => setDropdownOpen(false)}
                                        className={`app-user-dropdown__item ${
                                            location.pathname === ROUTES.DASHBOARD ? 'is-active' : ''
                                        }`}
                                        role="menuitem"
                                    >
                                        <i className="bi bi-grid-1x2" aria-hidden="true" />
                                        <span>Dashboard</span>
                                    </Link>
                                    <Link
                                        to={ROUTES.COURSES}
                                        onClick={() => setDropdownOpen(false)}
                                        className={`app-user-dropdown__item ${
                                            location.pathname.startsWith(ROUTES.COURSES) ? 'is-active' : ''
                                        }`}
                                        role="menuitem"
                                    >
                                        <i className="bi bi-journal-bookmark" aria-hidden="true" />
                                        <span>My Courses</span>
                                    </Link>
                                </>
                            )}

                            <button
                                type="button"
                                onClick={() => {
                                    setDropdownOpen(false);
                                    setIsProfileModalOpen(true);
                                }}
                                className="app-user-dropdown__item"
                                role="menuitem"
                            >
                                <i className="bi bi-person-gear" aria-hidden="true" />
                                <span>Account Profile</span>
                            </button>

                            <div className="app-user-dropdown__divider" role="separator" />

                            <button
                                type="button"
                                onClick={() => {
                                    setDropdownOpen(false);
                                    logout();
                                }}
                                disabled={isLoggingOut}
                                className="app-user-dropdown__item app-user-dropdown__item--danger"
                                role="menuitem"
                            >
                                <i
                                    className={`bi ${isLoggingOut ? 'bi-hourglass-split' : 'bi-box-arrow-right'}`}
                                    aria-hidden="true"
                                />
                                <span>{isLoggingOut ? 'Logging out...' : 'Sign Out'}</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <UserProfileModal
                show={isProfileModalOpen}
                onHide={() => setIsProfileModalOpen(false)}
            />
        </header>
    );
}
