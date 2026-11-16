import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function MainLayout() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
    const location = useLocation();

    // Close mobile drawer whenever route changes
    useEffect(() => {
        if (isMobileDrawerOpen) {
            setIsMobileDrawerOpen(false);
        }
    }, [location.pathname, isMobileDrawerOpen]);

    // Handle Escape key to close mobile drawer
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isMobileDrawerOpen) {
                setIsMobileDrawerOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isMobileDrawerOpen]);

    // Prevent background scrolling when mobile drawer is open
    useEffect(() => {
        if (isMobileDrawerOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isMobileDrawerOpen]);

    return (
        <div className="app-shell d-flex min-vh-100 bg-canvas">
            {/* Desktop Sticky Sidebar */}
            <div className="d-none d-lg-block flex-shrink-0">
                <Sidebar
                    isCollapsed={isCollapsed}
                    onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
                />
            </div>

            {/* Mobile Off-canvas Drawer & Backdrop */}
            {isMobileDrawerOpen && (
                <>
                    <div
                        className="sidebar-backdrop position-fixed inset-0"
                        onClick={() => setIsMobileDrawerOpen(false)}
                        aria-hidden="true"
                    />
                    <div
                        className="sidebar-drawer position-fixed top-0 bottom-0 start-0 z-index-modal bg-white shadow-lg"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Navigation drawer"
                    >
                        <Sidebar isMobile onNavigate={() => setIsMobileDrawerOpen(false)} />
                    </div>
                </>
            )}

            {/* Main Application Area */}
            <div
                className={`app-main flex-grow-1 d-flex flex-column min-vh-100 ${
                    isCollapsed ? 'app-main--collapsed' : ''
                }`}
            >
                <Navbar onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)} />

                <main className="app-content flex-grow-1 p-3 p-sm-4 p-md-5">
                    <div className="container-fluid p-0" style={{ maxWidth: 1400 }}>
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
