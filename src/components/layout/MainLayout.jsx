import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Offcanvas from 'react-bootstrap/Offcanvas';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function MainLayout() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
    const location = useLocation();

    // Auto-close mobile drawer whenever route changes
    useEffect(() => {
        setIsMobileDrawerOpen(false);
    }, [location.pathname]);

    // Reset scroll position to top on every route or workspace tab switch
    useEffect(() => {
        if (location.hash) return;
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        const scrollContainers = document.querySelectorAll('.app-main, .app-content, main');
        scrollContainers.forEach((el) => {
            if (el && typeof el.scrollTop === 'number') {
                el.scrollTop = 0;
            }
        });
    }, [location.pathname, location.hash]);

    return (
        <div className="app-shell d-flex min-vh-100 bg-canvas">
            {/* Desktop Sticky Sidebar (>= 992px) */}
            <div className="d-none d-lg-block flex-shrink-0">
                <Sidebar
                    isCollapsed={isCollapsed}
                    onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
                />
            </div>

            {/* Mobile Offcanvas Navigation Drawer (< 992px) */}
            <Offcanvas
                id="mobile-nav-drawer"
                show={isMobileDrawerOpen}
                onHide={() => setIsMobileDrawerOpen(false)}
                placement="start"
                className="app-mobile-nav-offcanvas d-lg-none"
                aria-label="Mobile navigation drawer"
            >
                <Offcanvas.Body>
                    <Sidebar
                        isMobile
                        onNavigate={() => setIsMobileDrawerOpen(false)}
                        onCloseMobile={() => setIsMobileDrawerOpen(false)}
                    />
                </Offcanvas.Body>
            </Offcanvas>

            {/* Main Application Area */}
            <div
                className={`app-main flex-grow-1 d-flex flex-column min-vh-100 ${
                    isCollapsed ? 'app-main--collapsed' : ''
                }`}
            >
                <Navbar
                    isMobileNavOpen={isMobileDrawerOpen}
                    onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
                />

                <main className="app-content flex-grow-1 p-3 p-sm-4 p-md-5">
                    <div className="container-fluid p-0" style={{ maxWidth: 1400 }}>
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
