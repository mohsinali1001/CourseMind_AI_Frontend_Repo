/** Loading placeholder shaped like the workspace header and tab bar (prevents layout shift). */
export default function CourseWorkspaceSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading course workspace">
            <div className="workspace-hero mb-4 placeholder-glow">
                <span className="placeholder col-3 mb-3 rounded" style={{ height: 14 }} />
                <div className="row g-4">
                    <div className="col-12 col-lg-8">
                        <span className="placeholder col-2 mb-3 rounded-pill" style={{ height: 22 }} />
                        <span className="placeholder col-8 mb-3 rounded d-block" style={{ height: 36 }} />
                        <span className="placeholder col-12 mb-2 rounded d-block" style={{ height: 14 }} />
                        <span className="placeholder col-9 rounded d-block" style={{ height: 14 }} />
                    </div>
                    <div className="col-12 col-lg-4">
                        <span className="placeholder col-12 rounded-4 d-block" style={{ height: 120 }} />
                    </div>
                </div>
            </div>
            <div className="workspace-tabs mb-4 placeholder-glow">
                {Array.from({ length: 5 }, (_, index) => (
                    <span key={index} className="placeholder rounded-3" style={{ width: 110, height: 34 }} />
                ))}
            </div>
        </div>
    );
}
