/**
 * Loading skeleton placeholder for Topic Insights page.
 * Uses the exact same CSS Grid row structure as the main table.
 */
export default function TopicInsightsSkeleton() {
    return (
        <div className="topic-insights-skeleton" aria-busy="true" aria-label="Loading topic insights">
            {/* Header skeleton */}
            <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 mb-4">
                <div>
                    <div className="placeholder-glow mb-2">
                        <span className="placeholder col-4 rounded" style={{ height: 28 }} />
                    </div>
                    <div className="placeholder-glow">
                        <span className="placeholder col-7 rounded" style={{ height: 16 }} />
                    </div>
                </div>
                <div className="placeholder-glow d-flex gap-2">
                    <span className="placeholder rounded" style={{ width: 140, height: 34 }} />
                    <span className="placeholder rounded" style={{ width: 90, height: 34 }} />
                </div>
            </div>

            {/* 3 Stats cards skeleton */}
            <div className="row g-3 mb-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="col-12 col-md-4">
                        <div className="card border border-light-subtle shadow-2xs rounded-4 p-4 bg-white">
                            <div className="d-flex align-items-center justify-content-between">
                                <div className="w-100">
                                    <div className="placeholder-glow mb-2">
                                        <span className="placeholder col-5 rounded" style={{ height: 14 }} />
                                    </div>
                                    <div className="placeholder-glow mb-2">
                                        <span className="placeholder col-3 rounded" style={{ height: 28 }} />
                                    </div>
                                    <div className="placeholder-glow">
                                        <span className="placeholder col-7 rounded" style={{ height: 12 }} />
                                    </div>
                                </div>
                                <div
                                    className="bg-light rounded-3 flex-shrink-0 placeholder"
                                    style={{ width: 44, height: 44 }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Table skeleton with matching CSS Grid structure */}
            <div className="card border border-light-subtle shadow-sm rounded-4 bg-white overflow-hidden p-3.5">
                <div className="d-flex align-items-center justify-content-between mb-3.5">
                    <div className="placeholder-glow w-50">
                        <span className="placeholder col-6 rounded" style={{ height: 38 }} />
                    </div>
                    <div className="placeholder-glow d-flex gap-2">
                        <span className="placeholder rounded" style={{ width: 130, height: 38 }} />
                        <span className="placeholder rounded" style={{ width: 150, height: 38 }} />
                    </div>
                </div>

                <div className="insights-grid-container">
                    <div className="insights-grid-row insights-grid-header">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((col) => (
                            <div key={col} className="placeholder-glow">
                                <span className="placeholder col-8 rounded" style={{ height: 14 }} />
                            </div>
                        ))}
                    </div>

                    {[1, 2, 3, 4, 5].map((row) => (
                        <div key={row} className="insights-grid-row">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((cell) => (
                                <div key={cell} className="placeholder-glow">
                                    <span className="placeholder col-10 rounded" style={{ height: 16 }} />
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
