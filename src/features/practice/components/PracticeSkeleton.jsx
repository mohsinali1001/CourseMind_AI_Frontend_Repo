/**
 * PracticeSkeleton - Loading placeholders for Practice Question Bank.
 */
export default function PracticeSkeleton() {
    return (
        <div className="d-flex flex-column gap-3">
            {[1, 2, 3].map((key) => (
                <div key={key} className="card border-0 shadow-xs rounded-3 p-3.5 bg-white placeholder-glow">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                        <div className="d-flex align-items-center gap-2">
                            <span className="placeholder rounded" style={{ width: 20, height: 20 }} />
                            <span className="placeholder rounded-pill" style={{ width: 60, height: 20 }} />
                            <span className="placeholder rounded-pill" style={{ width: 100, height: 20 }} />
                        </div>
                        <span className="placeholder rounded" style={{ width: 80, height: 28 }} />
                    </div>
                    <p className="placeholder col-10 mb-2" style={{ height: 18 }} />
                    <p className="placeholder col-7 mb-3" style={{ height: 16 }} />
                    <div className="d-flex gap-2">
                        <span className="placeholder rounded col-3" style={{ height: 28 }} />
                        <span className="placeholder rounded col-3" style={{ height: 28 }} />
                    </div>
                </div>
            ))}
        </div>
    );
}
