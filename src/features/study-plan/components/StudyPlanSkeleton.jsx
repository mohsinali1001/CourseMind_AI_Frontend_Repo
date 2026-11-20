/**
 * StudyPlanSkeleton - Loading placeholder for study schedule.
 */
export default function StudyPlanSkeleton() {
    return (
        <div className="placeholder-glow">
            <div className="card border-0 rounded-4 p-4 bg-white shadow-sm mb-4">
                <span className="placeholder col-4 mb-2" style={{ height: 24 }} />
                <span className="placeholder col-12 rounded-pill" style={{ height: 8 }} />
            </div>

            {[1, 2].map((key) => (
                <div key={key} className="card border-0 rounded-4 p-4 bg-white shadow-sm mb-3.5">
                    <div className="d-flex justify-content-between mb-3">
                        <span className="placeholder col-3" style={{ height: 20 }} />
                        <span className="placeholder col-2" style={{ height: 16 }} />
                    </div>
                    <div className="p-3 rounded-3 bg-light mb-2">
                        <span className="placeholder col-6 mb-1" style={{ height: 18 }} />
                        <span className="placeholder col-8" style={{ height: 14 }} />
                    </div>
                </div>
            ))}
        </div>
    );
}
