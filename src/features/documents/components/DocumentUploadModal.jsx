import { useRef, useState } from 'react';
import { ProgressBar } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useUploadDocument } from '../hooks/useDocumentMutations';
import { DOCUMENT_TYPE_OPTIONS, EXTRACTION_HINTS, MAX_UPLOAD_MB } from '../constants';
import {
    sanitizeUploadFields,
    titleFromFilename,
    uploadFormSchema,
    validatePdfFile,
} from '../schemas';
import { formatFileSize } from '@/utils/formatFileSize';
import { getFieldErrors } from '@/utils/getErrorMessage';
import { getAiErrorMessage } from '@/utils/aiErrors';

const DEFAULT_VALUES = { document_type: '', title: '', academic_year: '' };

/**
 * DocumentUploadModal - Pick one PDF, describe it and upload it with a progress bar.
 * The file is checked in the browser first (PDF only, at most 25 MB). Server errors
 * (duplicate file, not a real PDF, storage down) show inside the modal.
 */
export default function DocumentUploadModal({
    show,
    onHide,
    courseId,
    onUploaded,
    isQuotaExhausted = false,
}) {
    const [file, setFile] = useState(null);
    const [fileError, setFileError] = useState(null);
    const [submitError, setSubmitError] = useState(null);
    const [progress, setProgress] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const abortRef = useRef(null);

    const uploadMutation = useUploadDocument(courseId);
    const isUploading = uploadMutation.isPending;

    const {
        register,
        handleSubmit,
        reset,
        setError,
        control,
        formState: { errors },
    } = useForm({ resolver: zodResolver(uploadFormSchema), defaultValues: DEFAULT_VALUES });

    const documentType = useWatch({ control, name: 'document_type' });
    const titleValue = useWatch({ control, name: 'title' }) || '';

    const resetAll = () => {
        reset(DEFAULT_VALUES);
        setFile(null);
        setFileError(null);
        setSubmitError(null);
        setProgress(0);
        setIsDragging(false);
        uploadMutation.reset();
    };

    const chooseFile = (candidate) => {
        setSubmitError(null);
        const message = validatePdfFile(candidate);
        if (message) {
            setFile(null);
            setFileError(message);
            return;
        }
        setFile(candidate);
        setFileError(null);
    };

    const handleInputChange = (event) => {
        const [picked] = event.target.files ?? [];
        if (picked) chooseFile(picked);
        event.target.value = ''; // lets the same file be picked again after removing it
    };

    const handleDrop = (event) => {
        event.preventDefault();
        setIsDragging(false);
        if (isUploading) return;
        const dropped = Array.from(event.dataTransfer?.files ?? []);
        if (dropped.length > 1) {
            setFile(null);
            setFileError('Upload one PDF at a time.');
            return;
        }
        if (dropped[0]) chooseFile(dropped[0]);
    };

    const removeFile = () => {
        setFile(null);
        setFileError(null);
        setSubmitError(null);
    };

    const onSubmit = async (values) => {
        const message = validatePdfFile(file);
        if (message) {
            setFileError(message);
            return;
        }

        setSubmitError(null);
        setProgress(0);
        abortRef.current = new AbortController();

        try {
            const created = await uploadMutation.mutateAsync({
                file,
                fields: sanitizeUploadFields(values),
                onProgress: setProgress,
                signal: abortRef.current.signal,
            });
            onUploaded?.(created);
            onHide();
        } catch (error) {
            setProgress(0);
            if (error?.code === 'ERR_CANCELED') return;

            const fieldErrors = getFieldErrors(error);
            const fieldNames = Object.keys(fieldErrors);
            if (fieldNames.length > 0) {
                fieldNames.forEach((name) =>
                    setError(name === 'file' ? 'root' : name, { type: 'server', message: fieldErrors[name] })
                );
            } else {
                setSubmitError(getAiErrorMessage(error) || 'Upload failed. Please try again.');
            }
        } finally {
            abortRef.current = null;
        }
    };

    const cancelUpload = () => abortRef.current?.abort();

    const rootError = submitError || errors.root?.message;
    const finishing = isUploading && progress >= 100;

    return (
        <Modal
            show={show}
            onHide={isUploading ? undefined : onHide}
            onExited={resetAll}
            title="Upload a PDF"
            subtitle={`PDF only, up to ${MAX_UPLOAD_MB} MB. CourseMind reads the text, so scanned images will not work.`}
            backdrop={isUploading ? 'static' : true}
            keyboard={!isUploading}
            closeButton={!isUploading}
            size="lg"
        >
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                {rootError && (
                    <div className="alert alert-danger d-flex align-items-start gap-2 mb-3 py-2 text-sm" role="alert">
                        <i className="bi bi-exclamation-octagon-fill mt-1" aria-hidden="true" />
                        <span>{rootError}</span>
                    </div>
                )}

                <fieldset disabled={isUploading} className="border-0 p-0 m-0">
                    {/* File */}
                    <div className="mb-3">
                        <span className="form-label text-xs fw-semibold text-uppercase d-block mb-2">
                            PDF file <span className="text-danger">*</span>
                        </span>

                        {file ? (
                            <div className="upload-file-card">
                                <span className="icon-tile icon-tile--sm icon-tile--primary">
                                    <i className="bi bi-file-earmark-pdf" aria-hidden="true" />
                                </span>
                                <div className="flex-grow-1 min-w-0" style={{ minWidth: 0 }}>
                                    <div className="fw-semibold text-dark text-truncate" title={file.name}>
                                        {file.name}
                                    </div>
                                    <div className="text-xs text-secondary">{formatFileSize(file.size)}</div>
                                </div>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-ghost"
                                    onClick={removeFile}
                                    aria-label={`Remove ${file.name}`}
                                >
                                    <i className="bi bi-x-lg" aria-hidden="true" />
                                </button>
                            </div>
                        ) : (
                            <label
                                htmlFor="document-file"
                                className={`upload-dropzone${isDragging ? ' upload-dropzone--dragging' : ''}${
                                    fileError ? ' upload-dropzone--invalid' : ''
                                }`}
                                onDragOver={(event) => {
                                    event.preventDefault();
                                    setIsDragging(true);
                                }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleDrop}
                            >
                                <i className="bi bi-cloud-arrow-up upload-dropzone__icon" aria-hidden="true" />
                                <span className="fw-semibold text-dark">Drop a PDF here or click to browse</span>
                                <span className="text-xs">One file, up to {MAX_UPLOAD_MB} MB</span>
                            </label>
                        )}

                        <input
                            id="document-file"
                            name="file"
                            type="file"
                            accept="application/pdf,.pdf"
                            className="visually-hidden"
                            onChange={handleInputChange}
                            aria-describedby={fileError ? 'document-file-error' : undefined}
                        />

                        {fileError && (
                            <div id="document-file-error" className="text-danger text-xs mt-2 d-flex align-items-center gap-1" role="alert">
                                <i className="bi bi-exclamation-circle" aria-hidden="true" />
                                <span>{fileError}</span>
                            </div>
                        )}
                    </div>

                    <div className="row g-3">
                        <div className="col-12 col-md-6">
                            <label
                                htmlFor="document-type"
                                className="form-label text-xs fw-semibold text-uppercase mb-2"
                            >
                                Document type <span className="text-danger">*</span>
                            </label>
                            <select
                                id="document-type"
                                className={`form-select${errors.document_type ? ' is-invalid' : ''}`}
                                aria-invalid={Boolean(errors.document_type)}
                                {...register('document_type')}
                            >
                                <option value="">Choose a type</option>
                                {DOCUMENT_TYPE_OPTIONS.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                            {errors.document_type && (
                                <div className="invalid-feedback d-block text-xs mt-1">
                                    {errors.document_type.message}
                                </div>
                            )}
                            {documentType && EXTRACTION_HINTS[documentType] && (
                                <div className="text-xs text-primary mt-1.5 d-flex align-items-center gap-1.5">
                                    <i className="bi bi-magic" aria-hidden="true" />
                                    <span>{EXTRACTION_HINTS[documentType]}</span>
                                </div>
                            )}
                        </div>

                        <div className="col-12 col-md-6">
                            <Input
                                label="Academic year"
                                id="document-year"
                                type="number"
                                inputMode="numeric"
                                min={1900}
                                max={2200}
                                placeholder="e.g. 2024"
                                error={errors.academic_year?.message}
                                helperText={
                                    documentType === 'past_paper'
                                        ? 'Recommended for past papers, so questions can be grouped by exam year.'
                                        : 'Optional'
                                }
                                {...register('academic_year')}
                            />
                        </div>

                        <div className="col-12">
                            <Input
                                label="Title"
                                id="document-title"
                                placeholder={file ? titleFromFilename(file.name) : 'Defaults to the file name'}
                                error={errors.title?.message}
                                helperText={`Optional. ${titleValue.length}/200 characters`}
                                {...register('title')}
                            />
                        </div>
                    </div>
                </fieldset>

                {isUploading && (
                    <div className="mt-4" role="status" aria-live="polite">
                        <div className="d-flex justify-content-between text-xs text-secondary mb-1">
                            <span>{finishing ? 'Upload complete. Saving your file...' : 'Uploading...'}</span>
                            <span>{progress}%</span>
                        </div>
                        <ProgressBar
                            now={progress}
                            animated={finishing}
                            striped={finishing}
                            style={{ height: '0.5rem' }}
                            aria-label="Upload progress"
                        />
                    </div>
                )}

                <div className="d-flex justify-content-end gap-2 pt-4">
                    {isUploading ? (
                        <Button variant="white" onClick={cancelUpload} disabled={finishing}>
                            Cancel upload
                        </Button>
                    ) : (
                        <Button variant="white" onClick={onHide}>
                            Cancel
                        </Button>
                    )}
                    <span
                        className="d-inline-block"
                        title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                    >
                        <Button
                            type="submit"
                            variant="gradient"
                            isLoading={isUploading}
                            disabled={isQuotaExhausted}
                            loadingText="Uploading..."
                            leftIcon={<i className="bi bi-upload" aria-hidden="true" />}
                        >
                            Upload PDF
                        </Button>
                    </span>
                </div>
            </form>
        </Modal>
    );
}
