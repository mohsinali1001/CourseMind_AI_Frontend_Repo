import { useEffect, useMemo, useState } from 'react';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import Pagination from '@/components/shared/Pagination';
import Button from '@/components/ui/Button';
import AiQuotaBadge from '@/components/shared/AiQuotaBadge';
import { useCourseWorkspace } from '@/features/courses/hooks/useCourseWorkspace';
import { useAiQuota } from '@/hooks/useAiQuota';
import { useDebounce } from '@/hooks/useDebounce';
import { getErrorMessage, getRequestId } from '@/utils/getErrorMessage';
import DocumentFilters from '../components/DocumentFilters';
import DocumentStatsStrip from '../components/DocumentStatsStrip';
import DocumentTable from '../components/DocumentTable';
import DocumentsSkeleton from '../components/DocumentsSkeleton';
import DocumentUploadModal from '../components/DocumentUploadModal';
import { useDocuments } from '../hooks/useDocuments';
import { useDocumentStats } from '../hooks/useDocumentStats';
import {
    useDeleteDocument,
    useDownloadDocument,
    useRetryDocument,
} from '../hooks/useDocumentMutations';
import { PAGE_SIZE } from '../constants';

/** Documents tab: upload PDFs, watch them get processed, and manage them. */
export default function DocumentsPage() {
    const { course } = useCourseWorkspace();
    const courseId = course.id;
    const remainingQuota = useAiQuota();
    const isQuotaExhausted = remainingQuota === 0;

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [documentType, setDocumentType] = useState('');
    const [status, setStatus] = useState('');
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const debouncedSearch = useDebounce(search.trim(), 350);

    const filters = useMemo(
        () => ({
            page,
            limit: PAGE_SIZE,
            search: debouncedSearch || undefined,
            document_type: documentType || undefined,
            status: status || undefined,
        }),
        [page, debouncedSearch, documentType, status]
    );

    const { documents, meta, isLoading, isFetching, isPlaceholderData, isError, error, refetch } =
        useDocuments(courseId, filters);
    const { stats } = useDocumentStats(courseId);

    const retryMutation = useRetryDocument(courseId);
    const deleteMutation = useDeleteDocument(courseId);
    const { download, downloadingId } = useDownloadDocument();

    const hasFilters = Boolean(search.trim() || documentType || status);

    // After deleting the last row of a page, step back to the last page that still exists.
    useEffect(() => {
        if (!isLoading && !isPlaceholderData && documents.length === 0 && page > 1 && meta.total > 0) {
            setPage(Math.max(1, meta.total_pages));
        }
    }, [isLoading, isPlaceholderData, documents.length, page, meta.total, meta.total_pages]);

    const changeFilter = (setter) => (value) => {
        setter(value);
        setPage(1);
    };

    const clearFilters = () => {
        setSearch('');
        setDocumentType('');
        setStatus('');
        setPage(1);
    };

    const selectStatusFromCard = (nextStatus) => {
        setStatus((current) => (current === nextStatus ? '' : nextStatus));
        setPage(1);
    };

    // A new document appears first, but a filter could hide it, so show everything.
    const handleUploaded = () => {
        clearFilters();
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await deleteMutation.mutateAsync(deleteTarget.id);
        } catch {
            // The mutation already showed the reason in a toast.
        } finally {
            setDeleteTarget(null);
        }
    };

    const retryingId = retryMutation.isPending ? retryMutation.variables : null;

    const renderContent = () => {
        if (isLoading) return <DocumentsSkeleton />;

        if (isError && documents.length === 0) {
            return (
                <ErrorState
                    title="Could not load documents"
                    message={getErrorMessage(error, 'Unable to retrieve the documents from the server.')}
                    onRetry={refetch}
                    requestId={getRequestId(error)}
                />
            );
        }

        if (documents.length === 0) {
            if (hasFilters) {
                return (
                    <EmptyState
                        icon="bi-funnel"
                        iconVariant="violet"
                        title="No documents match your filters"
                        description="Try a different search, or clear the filters to see every document in this course."
                        action={
                            <Button variant="white" size="sm" onClick={clearFilters}>
                                Clear filters
                            </Button>
                        }
                    />
                );
            }
            return (
                <EmptyState
                    icon="bi-cloud-arrow-up"
                    title="No documents yet"
                    description="Upload your syllabus, lecture notes or past papers as text-based PDFs. Once a document is ready, AI chat and practice can use it."
                    action={
                        <span
                            className="d-inline-block"
                            title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                        >
                            <Button
                                variant="gradient"
                                onClick={() => setIsUploadOpen(true)}
                                disabled={isQuotaExhausted}
                                leftIcon={<i className="bi bi-upload" aria-hidden="true" />}
                            >
                                Upload your first PDF
                            </Button>
                        </span>
                    }
                />
            );
        }

        return (
            <>
                <DocumentTable
                    documents={documents}
                    onDownload={(doc) => download(doc.id)}
                    onRetry={(doc) => retryMutation.mutate(doc.id)}
                    onDelete={setDeleteTarget}
                    downloadingId={downloadingId}
                    retryingId={retryingId}
                    isRefreshing={isPlaceholderData}
                    isQuotaExhausted={isQuotaExhausted}
                />
                <Pagination
                    page={meta.page}
                    totalPages={meta.total_pages}
                    total={meta.total}
                    limit={meta.limit}
                    hasNext={meta.has_next}
                    hasPrev={meta.has_prev}
                    onPageChange={setPage}
                />
            </>
        );
    };

    return (
        <div className="course-tab-content d-flex flex-column gap-4">
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                <div>
                    <h2 className="h4 fw-bold mb-1">Documents</h2>
                    <p className="text-secondary text-sm mb-0">
                        Upload your syllabus, lecture materials and past papers.
                    </p>
                </div>
                <div className="d-flex align-items-center gap-2.5 flex-wrap">
                    <AiQuotaBadge />
                    <span
                        className="d-inline-block"
                        title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                    >
                        <Button
                            variant="gradient"
                            onClick={() => setIsUploadOpen(true)}
                            disabled={isQuotaExhausted}
                            leftIcon={<i className="bi bi-upload" aria-hidden="true" />}
                        >
                            Upload PDF
                        </Button>
                    </span>
                </div>
            </div>

            {isQuotaExhausted && (
                <div className="cm-quota-banner" role="status">
                    <i className="bi bi-info-circle-fill flex-shrink-0" aria-hidden="true" />
                    <span>
                        Daily AI limit reached (0 requests left today). New document uploads and retries are paused until daily reset, while viewing and downloading existing documents remain accessible.
                    </span>
                </div>
            )}

            <DocumentStatsStrip stats={stats} activeStatus={status} onSelect={selectStatusFromCard} />

            <DocumentFilters
                search={search}
                onSearchChange={changeFilter(setSearch)}
                documentType={documentType}
                onDocumentTypeChange={changeFilter(setDocumentType)}
                status={status}
                onStatusChange={changeFilter(setStatus)}
                hasFilters={hasFilters}
                onClear={clearFilters}
                total={meta.total}
                isFetching={isFetching && !isLoading}
            />

            <div aria-live="polite">{renderContent()}</div>

            <DocumentUploadModal
                show={isUploadOpen}
                onHide={() => setIsUploadOpen(false)}
                courseId={courseId}
                onUploaded={handleUploaded}
                isQuotaExhausted={isQuotaExhausted}
            />

            <ConfirmDialog
                show={Boolean(deleteTarget)}
                onHide={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title="Delete Document"
                message="This permanently deletes the PDF, the text CourseMind extracted from it and its topic links. Chat and practice will stop using it. It cannot be undone."
                itemTitle={deleteTarget?.title}
                confirmText="Delete Document"
                confirmVariant="danger"
                isLoading={deleteMutation.isPending}
            />
        </div>
    );
}
