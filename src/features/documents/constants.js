export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
export const MAX_UPLOAD_MB = 25;
export const PAGE_SIZE = 10;

export const DOCUMENT_TYPES = Object.freeze({
    syllabus: { value: 'syllabus', label: 'Syllabus', icon: 'bi-list-check' },
    lecture_material: { value: 'lecture_material', label: 'Lecture material', icon: 'bi-easel' },
    past_paper: { value: 'past_paper', label: 'Past paper', icon: 'bi-journal-text' },
});

export const DOCUMENT_TYPE_OPTIONS = Object.freeze(Object.values(DOCUMENT_TYPES));

export const getDocumentTypeLabel = (type) => DOCUMENT_TYPES[type]?.label ?? type ?? '';

/**
 * Status look. Colour is always paired with a label and an icon.
 * processing is animated (spinner) in DocumentStatusBadge.
 */
export const DOCUMENT_STATUS = Object.freeze({
    queued: { value: 'queued', label: 'Queued', variant: 'neutral', icon: 'bi-clock' },
    processing: { value: 'processing', label: 'Processing', variant: 'info', icon: null },
    ready: { value: 'ready', label: 'Ready', variant: 'success', icon: 'bi-check-circle-fill' },
    failed: { value: 'failed', label: 'Failed', variant: 'danger', icon: 'bi-exclamation-triangle-fill' },
});

export const DOCUMENT_STATUS_OPTIONS = Object.freeze(Object.values(DOCUMENT_STATUS));

export const isActiveStatus = (status) => status === 'queued' || status === 'processing';

export const SCANNED_PDF_HINT = 'Scanned PDFs are not supported yet. Upload a text-based PDF.';

/** Document types eligible for AI topic / question extraction */
export const EXTRACTION_ELIGIBLE_TYPES = Object.freeze(['syllabus', 'past_paper']);

/**
 * Check if a document is eligible for extraction retry.
 * Only documents with status === 'ready' and document_type in ['syllabus', 'past_paper'] are eligible.
 */
export const isExtractionEligible = (doc) =>
    doc?.status === 'ready' && EXTRACTION_ELIGIBLE_TYPES.includes(doc?.document_type);

/** Hints displayed below the document type selector in upload modal */
export const EXTRACTION_HINTS = Object.freeze({
    syllabus: 'After processing, CourseMind extracts topics for you to review.',
    past_paper: 'After processing, CourseMind extracts questions for you to review.',
});

/** Confirmation dialog explanation message */
export const EXTRACTION_RETRY_MESSAGE =
    'Re-running extraction will replace unreviewed AI-extracted topics or questions. Manually created and reviewed items will be kept.';

/** The AI worker says "No readable text found. This may be a scanned PDF." */
export const isScannedPdfError = (message) =>
    typeof message === 'string' && /no readable text|scanned|ocr/i.test(message);
