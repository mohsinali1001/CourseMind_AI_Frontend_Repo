/** Loading placeholder shaped like the documents table. */
export default function DocumentsSkeleton({ rows = 4 }) {
    return (
        <div className="card border-0 shadow-sm rounded-4 bg-white p-3" aria-busy="true" aria-label="Loading documents">
            {Array.from({ length: rows }, (_, index) => (
                <div key={index} className="d-flex align-items-center gap-3 py-3 border-bottom">
                    <span className="cm-skeleton flex-shrink-0" style={{ width: '1.875rem', height: '1.875rem' }} />
                    <div className="flex-grow-1">
                        <span className="cm-skeleton mb-2" style={{ width: '55%', height: '0.875rem' }} />
                        <span className="cm-skeleton" style={{ width: '30%', height: '0.625rem' }} />
                    </div>
                    <span className="cm-skeleton d-none d-md-block" style={{ width: '5rem', height: '1.25rem' }} />
                    <span className="cm-skeleton" style={{ width: '4.5rem', height: '1.5rem', borderRadius: '999px' }} />
                </div>
            ))}
        </div>
    );
}
