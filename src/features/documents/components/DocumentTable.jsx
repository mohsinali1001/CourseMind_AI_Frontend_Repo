import DocumentRow from './DocumentRow';

const COLUMNS = ['Document', 'Type', 'Year', 'Pages', 'Size', 'Status', 'Uploaded'];

/** Table of documents. Scrolls sideways on narrow screens instead of squeezing the columns. */
export default function DocumentTable({
    documents,
    onDownload,
    onRetry,
    onDelete,
    downloadingId,
    retryingId,
    isRefreshing = false,
    isQuotaExhausted = false,
}) {
    return (
        <div className={`card border-0 shadow-sm rounded-4 bg-white overflow-hidden${isRefreshing ? ' opacity-75' : ''}`}>
            <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 document-table">
                    <caption className="visually-hidden">Documents in this course</caption>
                    <thead>
                        <tr>
                            {COLUMNS.map((column) => (
                                <th key={column} scope="col">
                                    {column}
                                </th>
                            ))}
                            <th scope="col" className="text-end">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {documents.map((doc) => (
                            <DocumentRow
                                key={doc.id}
                                doc={doc}
                                onDownload={onDownload}
                                onRetry={onRetry}
                                onDelete={onDelete}
                                isDownloading={downloadingId === doc.id}
                                isRetrying={retryingId === doc.id}
                                isQuotaExhausted={isQuotaExhausted}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
