/**
 * QuizDuelSkeleton - Loading placeholder matching duel layouts using Bootstrap placeholder-glow.
 */
export default function QuizDuelSkeleton() {
    return (
        <div className="quiz-duel-skeleton placeholder-glow">
            {/* Header skeleton */}
            <div className="card border-0 rounded-4 p-4 bg-white shadow-2xs mb-4">
                <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-3">
                        <span className="placeholder rounded-3" style={{ width: 48, height: 48 }} />
                        <div>
                            <span className="placeholder rounded col-5 d-block mb-2" style={{ width: 180, height: 20 }} />
                            <span className="placeholder rounded col-8 d-block" style={{ width: 280, height: 14 }} />
                        </div>
                    </div>
                    <span className="placeholder rounded-3" style={{ width: 100, height: 32 }} />
                </div>
            </div>

            {/* Scoreboard skeleton */}
            <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs mb-4">
                <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-3">
                        <span className="placeholder rounded-3" style={{ width: 44, height: 44 }} />
                        <div>
                            <span className="placeholder rounded d-block mb-1" style={{ width: 120, height: 16 }} />
                            <span className="placeholder rounded d-block" style={{ width: 80, height: 12 }} />
                        </div>
                    </div>
                    <span className="placeholder rounded-pill" style={{ width: 70, height: 24 }} />
                    <div className="d-flex align-items-center gap-3">
                        <div className="text-end">
                            <span className="placeholder rounded d-block mb-1" style={{ width: 120, height: 16 }} />
                            <span className="placeholder rounded d-block ms-auto" style={{ width: 80, height: 12 }} />
                        </div>
                        <span className="placeholder rounded-3" style={{ width: 44, height: 44 }} />
                    </div>
                </div>
            </div>

            {/* Arena columns skeleton */}
            <div className="row g-4">
                <div className="col-12 col-lg-5">
                    <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs h-100">
                        <span className="placeholder rounded d-block mb-4" style={{ width: 140, height: 18 }} />
                        <div className="d-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                            {Array.from({ length: 9 }).map((_, i) => (
                                <span key={i} className="placeholder rounded-3" style={{ height: 80 }} />
                            ))}
                        </div>
                    </div>
                </div>
                <div className="col-12 col-lg-7">
                    <div className="card border border-light-subtle rounded-4 p-4 bg-white shadow-2xs h-100">
                        <span className="placeholder rounded d-block mb-3" style={{ width: 100, height: 16 }} />
                        <span className="placeholder rounded d-block col-10 mb-2" style={{ height: 24 }} />
                        <span className="placeholder rounded d-block col-7 mb-4" style={{ height: 24 }} />
                        <div className="d-flex flex-column gap-2 mb-4">
                            <span className="placeholder rounded-3 d-block" style={{ height: 48 }} />
                            <span className="placeholder rounded-3 d-block" style={{ height: 48 }} />
                            <span className="placeholder rounded-3 d-block" style={{ height: 48 }} />
                            <span className="placeholder rounded-3 d-block" style={{ height: 48 }} />
                        </div>
                        <span className="placeholder rounded-3 d-block ms-auto" style={{ width: 140, height: 38 }} />
                    </div>
                </div>
            </div>
        </div>
    );
}
