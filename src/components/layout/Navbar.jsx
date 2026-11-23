import { useState, useRef, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLogout } from '@/features/auth/hooks/useLogout';
import UserProfileModal from '@/features/auth/components/UserProfileModal';
import { getInitials } from '@/utils/getInitials';
import NotificationBell from '@/features/notifications/components/NotificationBell';
import { ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

export default function Navbar({ onOpenMobileDrawer }) {
    const { user } = useAuth();
    const { logout, isPending: isLoggingOut } = useLogout();
    const location = useLocation();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
    const dropdownRef = useRef(null);

    const hasAvatar = Boolean(user?.avatar_url && failedAvatarUrl !== user?.avatar_url);

    // Close dropdown on click outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Derive page context based on path
    const pageTitle = (() => {
        const path = location.pathname;
        if (path === ROUTES.DASHBOARD) return 'Dashboard';
        if (path === ROUTES.COURSES) return 'My Courses';
        if (path.startsWith('/courses/')) return 'Course Workspace';
        if (path === ROUTES.ADMIN) return 'Admin Overview';
        if (path === ROUTES.ADMIN_USERS) return 'User Directory';
        if (path === ROUTES.ADMIN_COURSES) return 'Course Inventory';
        return 'Workspace';
    })();

    return (
        <header className="app-navbar sticky-top d-flex align-items-center justify-content-between px-3 px-md-4 border-bottom border-slate-100">
            {/* Left: Mobile Toggle & Page Context */}
            <div className="d-flex align-items-center gap-3">
                <button
                    type="button"
                    onClick={onOpenMobileDrawer}
                    className="btn btn-sm btn-ghost p-2 rounded-2 text-dark d-lg-none d-flex align-items-center justify-content-center"
                    aria-label="Open navigation menu"
                >
                    <i className="bi bi-list fs-5" aria-hidden="true" />
                </button>

                <div className="d-flex align-items-center gap-2">
                    <span className="fw-bold text-dark fs-6 tracking-tight mb-0">{pageTitle}</span>
                    <span className="text-muted d-none d-sm-inline">•</span>
                    <span className="badge badge-soft-neutral d-none d-sm-inline-flex text-xs">
                        Academic Workspace
                    </span>
                </div>
            </div>

            {/* Right: Role indicator & User Menu */}
            <div className="d-flex align-items-center gap-2 gap-md-3">
                {user?.role === ROLES.ADMIN && (
                    <span className="badge badge-soft-violet rounded-pill px-2.5 py-1 text-xs d-none d-md-inline-flex align-items-center gap-1">
                        <i className="bi bi-shield-fill text-purple" aria-hidden="true" />
                        <span>Administrator</span>
                    </span>
                )}

                {/* Notification Bell */}
                {user && <NotificationBell />}

                {/* User Profile Dropdown */}
                <div className="position-relative" ref={dropdownRef}>
                    <button
                        type="button"
                        onClick={() => setDropdownOpen((prev) => !prev)}
                        className="btn btn-ghost p-1 ps-2 pe-2 rounded-pill d-flex align-items-center gap-2 border-0 shadow-none text-dark"
                        aria-expanded={dropdownOpen}
                        aria-haspopup="true"
                        aria-label="User account menu"
                    >
                        {hasAvatar ? (
                            <img
                                src={user.avatar_url}
                                alt={user.full_name || 'User'}
                                className="rounded-circle shadow-sm object-fit-cover flex-shrink-0"
                                style={{ width: 34, height: 34 }}
                                onError={() => setFailedAvatarUrl(user?.avatar_url)}
                            />
                        ) : (
                            <div
                                className="avatar-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold text-white text-xs rounded-circle shadow-sm"
                                style={{
                                    width: 34,
                                    height: 34,
                                    background: 'linear-gradient(135deg, #0077fe, #6366f1)',
                                }}
                            >
                                {getInitials(user?.full_name)}
                            </div>
                        )}

                        <span className="text-xs fw-semibold d-none d-sm-inline text-truncate" style={{ maxWidth: 120 }}>
                            {user?.full_name || 'Student'}
                        </span>

                        <i className="bi bi-chevron-down text-muted text-xs" aria-hidden="true" />
                    </button>

                    {/* Dropdown Menu */}
                    {dropdownOpen && (
                        <div
                            className="dropdown-menu dropdown-menu-end show shadow-lg border border-slate-100 rounded-3 p-2 mt-2 position-absolute"
                            style={{ minWidth: 240, right: 0, zIndex: 1050 }}
                            role="menu"
                        >
                            {/* Profile Header */}
                            <div className="px-3 py-2 border-bottom border-slate-100 mb-1">
                                <div className="d-flex align-items-center gap-2 mb-1.5">
                                    {hasAvatar ? (
                                        <img
                                            src={user.avatar_url}
                                            alt={user.full_name || 'User'}
                                            className="rounded-circle border shadow-2xs object-fit-cover flex-shrink-0"
                                            style={{ width: 34, height: 34 }}
                                            onError={() => setFailedAvatarUrl(user?.avatar_url)}
                                        />
                                    ) : (
                                        <div
                                            className="avatar-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold text-white text-xs rounded-circle shadow-sm"
                                            style={{
                                                width: 34,
                                                height: 34,
                                                background: 'linear-gradient(135deg, #0077fe, #6366f1)',
                                            }}
                                        >
                                            {getInitials(user?.full_name)}
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-grow-1">
                                        <div className="text-xs fw-bold text-dark text-truncate">
                                            {user?.full_name || 'Student'}
                                        </div>
                                        <div className="text-2xs text-muted text-truncate">
                                            {user?.email || ''}
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <span
                                        className={`badge ${user?.role === ROLES.ADMIN
                                            ? 'badge-soft-violet'
                                            : 'badge-soft-primary'
                                            } text-xs`}
                                    >
                                        {user?.role === ROLES.ADMIN ? 'Administrator' : 'Student Account'}
                                    </span>
                                </div>
                            </div>

                            {/* Nav Options */}
                            <button
                                type="button"
                                onClick={() => {
                                    setDropdownOpen(false);
                                    setIsProfileModalOpen(true);
                                }}
                                className="dropdown-item rounded-2 text-xs py-2 d-flex align-items-center gap-2 text-secondary"
                                role="menuitem"
                            >
                                <i className="bi bi-person-gear text-muted" aria-hidden="true" />
                                <span>Profile & Settings</span>
                            </button>

                            <Link
                                to={ROUTES.DASHBOARD}
                                onClick={() => setDropdownOpen(false)}
                                className="dropdown-item rounded-2 text-xs py-2 d-flex align-items-center gap-2 text-secondary"
                                role="menuitem"
                            >
                                <i className="bi bi-grid-1x2 text-muted" aria-hidden="true" />
                                <span>Dashboard</span>
                            </Link>

                            <Link
                                to={ROUTES.COURSES}
                                onClick={() => setDropdownOpen(false)}
                                className="dropdown-item rounded-2 text-xs py-2 d-flex align-items-center gap-2 text-secondary"
                                role="menuitem"
                            >
                                <i className="bi bi-journal-bookmark text-muted" aria-hidden="true" />
                                <span>My Courses</span>
                            </Link>

                            {user?.role === ROLES.ADMIN && (
                                <Link
                                    to={ROUTES.ADMIN}
                                    onClick={() => setDropdownOpen(false)}
                                    className="dropdown-item rounded-2 text-xs py-2 d-flex align-items-center gap-2 text-secondary"
                                    role="menuitem"
                                >
                                    <i className="bi bi-shield-lock text-muted" aria-hidden="true" />
                                    <span>Admin Dashboard</span>
                                </Link>
                            )}

                            <div className="dropdown-divider my-1 border-slate-100" />

                            {/* Logout Action */}
                            <button
                                type="button"
                                onClick={() => {
                                    setDropdownOpen(false);
                                    logout();
                                }}
                                disabled={isLoggingOut}
                                className="dropdown-item rounded-2 text-xs py-2 d-flex align-items-center gap-2 text-danger"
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

            {/* Profile & Settings Modal */}
            <UserProfileModal
                show={isProfileModalOpen}
                onHide={() => setIsProfileModalOpen(false)}
            />
        </header>
    );
}
