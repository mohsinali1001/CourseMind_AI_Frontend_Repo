/**
 * Loading skeleton shimmer for Past Papers page.
 */
export default function PastPaperSkeleton() {
    return (
        <div className="past-papers-skeleton" aria-busy="true" aria-label="Loading past paper questions">
            {/* Header skeleton */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-white">
                <div className="d-flex justify-content-between align-items-center">
                    <div className="w-50">
                        <div className="cm-skeleton mb-2" style={{ height: 24, width: '40%' }} />
                        <div className="cm-skeleton" style={{ height: 16, width: '70%' }} />
                    </div>
                    <div className="d-flex gap-2">
                        <div className="cm-skeleton rounded-3" style={{ height: 36, width: 130 }} />
                        <div className="cm-skeleton rounded-3" style={{ height: 36, width: 120 }} />
                    </div>
                </div>
            </div>

            {/* Stats skeleton */}
            <div className="row g-3 mb-4">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="col-6 col-md-3">
                        <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
                            <div className="d-flex justify-content-between align-items-center">
                                <div className="w-50">
                                    <div className="cm-skeleton mb-2" style={{ height: 12, width: '80%' }} />
                                    <div className="cm-skeleton" style={{ height: 20, width: '50%' }} />
                                </div>
                                <div className="cm-skeleton rounded-3" style={{ width: 42, height: 42 }} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters skeleton */}
            <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
                <div className="row g-2">
                    <div className="col-4"><div className="cm-skeleton rounded-3" style={{ height: 32 }} /></div>
                    <div className="col-2"><div className="cm-skeleton rounded-3" style={{ height: 32 }} /></div>
                    <div className="col-2"><div className="cm-skeleton rounded-3" style={{ height: 32 }} /></div>
                    <div className="col-4"><div className="cm-skeleton rounded-3" style={{ height: 32 }} /></div>
                </div>
            </div>

            {/* Table skeleton */}
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="d-flex align-items-center gap-3 py-3 border-bottom">
                        <div className="cm-skeleton" style={{ width: 50, height: 20 }} />
                        <div className="cm-skeleton flex-grow-1" style={{ height: 20 }} />
                        <div className="cm-skeleton" style={{ width: 80, height: 20 }} />
                        <div className="cm-skeleton" style={{ width: 80, height: 20 }} />
                        <div className="cm-skeleton" style={{ width: 120, height: 20 }} />
                    </div>
                ))}
            </div>
        </div>
    );
}
