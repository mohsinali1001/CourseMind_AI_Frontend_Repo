/**
 * AgentDashboardSkeleton - Placeholder skeleton while loading agent advisor data.
 */
export default function AgentDashboardSkeleton() {
    return (
        <div className="placeholder-glow">
            {/* Header placeholder */}
            <div className="card border-0 rounded-4 p-4 bg-white shadow-sm mb-4">
                <span className="placeholder col-4 mb-2" style={{ height: 28 }} />
                <span className="placeholder col-8" style={{ height: 16 }} />
            </div>

            {/* Next best action placeholder */}
            <div className="card border-0 rounded-4 p-4 p-md-5 bg-white shadow-sm mb-4">
                <span className="placeholder col-3 rounded-pill mb-3" style={{ height: 22 }} />
                <span className="placeholder col-7 mb-3" style={{ height: 26 }} />
                <div className="d-flex gap-2">
                    <span className="placeholder col-3 rounded" style={{ height: 38 }} />
                    <span className="placeholder col-3 rounded" style={{ height: 38 }} />
                </div>
            </div>

            {/* Alerts & Reminders columns */}
            <div className="row g-3 mb-4">
                <div className="col-12 col-md-6">
                    <div className="card border-0 rounded-4 p-4 bg-white shadow-sm">
                        <span className="placeholder col-4 mb-3" style={{ height: 20 }} />
                        <span className="placeholder col-12 rounded mb-2" style={{ height: 64 }} />
                        <span className="placeholder col-12 rounded" style={{ height: 64 }} />
                    </div>
                </div>
                <div className="col-12 col-md-6">
                    <div className="card border-0 rounded-4 p-4 bg-white shadow-sm">
                        <span className="placeholder col-4 mb-3" style={{ height: 20 }} />
                        <span className="placeholder col-12 rounded mb-2" style={{ height: 64 }} />
                        <span className="placeholder col-12 rounded" style={{ height: 64 }} />
                    </div>
                </div>
            </div>
        </div>
    );
}
