/**
 * CourseListSkeleton renders placeholder skeleton cards during course loading
 * to prevent layout shift.
 */
export default function CourseListSkeleton({ count = 6, viewMode = 'grid' }) {
    const items = Array.from({ length: count }, (_, i) => i);

    if (viewMode === 'list') {
        return (
            <div className="d-flex flex-column gap-2" aria-busy="true" aria-label="Loading courses">
                {items.map((i) => (
                    <div
                        key={i}
                        className="card border-0 shadow-sm rounded-3 bg-white p-3 placeholder-glow"
                    >
                        <div className="row align-items-center g-3">
                            <div className="col-12 col-md-5">
                                <div className="d-flex align-items-center gap-2">
                                    <span className="placeholder rounded-pill col-2" style={{ height: 20 }} />
                                    <span className="placeholder rounded col-6" style={{ height: 20 }} />
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <span className="placeholder rounded col-5" style={{ height: 16 }} />
                            </div>
                            <div className="col-6 col-md-2 text-md-end">
                                <span className="placeholder rounded col-6" style={{ height: 16 }} />
                            </div>
                            <div className="col-12 col-md-2 d-flex justify-content-end gap-1">
                                <span className="placeholder rounded col-4" style={{ height: 28 }} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="row g-4" aria-busy="true" aria-label="Loading courses">
            {items.map((i) => (
                <div key={i} className="col-12 col-md-6 col-xl-4">
                    <div className="card h-100 border border-light-subtle shadow-sm rounded-4 bg-white p-4 placeholder-glow">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <span className="placeholder rounded-pill col-3" style={{ height: 22 }} />
                            <span className="placeholder rounded col-1" style={{ height: 22 }} />
                        </div>
                        <h4 className="placeholder rounded col-9 mb-3" style={{ height: 24 }} />
                        <p className="placeholder rounded col-12 mb-1" style={{ height: 14 }} />
                        <p className="placeholder rounded col-10 mb-1" style={{ height: 14 }} />
                        <p className="placeholder rounded col-8 mb-4" style={{ height: 14 }} />
                        <div className="pt-3 border-top d-flex align-items-center justify-content-between">
                            <span className="placeholder rounded col-4" style={{ height: 14 }} />
                            <span className="placeholder rounded col-3" style={{ height: 26 }} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
