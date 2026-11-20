/** Skeleton shown while the topic list is loading for the first time. */
export default function SyllabusSkeleton() {
    return (
        <div className="syllabus-skeleton" aria-busy="true" aria-label="Loading syllabus">
            {/* Stats */}
            <div className="row g-3 mb-4">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="col-6 col-md-4">
                        <div className="card border-0 shadow-sm rounded-4 p-3">
                            <div className="d-flex align-items-center gap-3">
                                <span className="cm-skeleton rounded-3" style={{ width: 44, height: 44 }} />
                                <div className="flex-grow-1">
                                    <span className="cm-skeleton rounded d-block mb-2" style={{ height: 10, width: '50%' }} />
                                    <span className="cm-skeleton rounded d-block" style={{ height: 20, width: '30%' }} />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Two-panel layout */}
            <div className="row g-4">
                <div className="col-12 col-lg-5">
                    <div className="card border-0 shadow-sm rounded-4 p-3">
                        <span className="cm-skeleton rounded mb-3 d-block" style={{ height: 32 }} />
                        {[0, 1, 2, 3, 4].map((i) => (
                            <span key={i} className="cm-skeleton rounded d-block mb-2" style={{ height: 42, marginLeft: `${(i % 3) * 16}px` }} />
                        ))}
                    </div>
                </div>
                <div className="col-12 col-lg-7">
                    <div className="card border-0 shadow-sm rounded-4 p-4">
                        <span className="cm-skeleton rounded mb-3 d-block" style={{ height: 24, width: '60%' }} />
                        <span className="cm-skeleton rounded mb-2 d-block" style={{ height: 14 }} />
                        <span className="cm-skeleton rounded mb-4 d-block" style={{ height: 14, width: '80%' }} />
                        <span className="cm-skeleton rounded d-block" style={{ height: 80 }} />
                    </div>
                </div>
            </div>
        </div>
    );
}
