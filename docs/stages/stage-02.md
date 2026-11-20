> Before building: read `docs/README.md` order. Backend is read only. Build only this stage.
> Split suggestion: 2A upload form and list, 2B polling, retry, download, delete and the useReadyDocuments hook.

# Stage 2. Documents

| **Item** | **Detail** |
| --- | --- |
| **Goal** | Let students upload PDFs to a course, see processing status, and manage them. |
| **Depends on** | Stage 1 |
| **Endpoints** | POST /courses/:courseId/documents (multipart) GET /courses/:courseId/documents GET /documents/:id GET /documents/:id/download POST /documents/:id/retry DELETE /documents/:id |

**Upload form**

- Fields: file (required, field name must be "file"), document_type (required: syllabus, lecture_material, past_paper), title (optional, 1 to 200 chars; defaults to the file name), academic_year (optional, 1900 to 2200; encourage it for past papers).

- Send as multipart/form-data, not JSON. Do not set Content-Type manually so the browser adds the boundary.

- Client checks before upload: PDF only (application/pdf or .pdf), one file, at most 25 MB. Show size in MB.

- Show an upload progress bar using Axios onUploadProgress.

- Success returns 201 with the new document (status queued).

**Document list**

- Columns: title, type, academic year, pages, size, status, uploaded date, actions.

- Filters: document_type, status, search; pagination with the shared Pagination component.

- Status badge colours: queued (grey), processing (blue, animated), ready (green), failed (red).

- Polling: while any visible document is queued or processing, refetch the list every 3 to 5 seconds; stop when none are. Pause polling when the tab is hidden.

- Failed documents show processing_error and a Retry button (POST retry returns 202 and sets status back to queued). Retry is only valid for failed documents (otherwise 409).

- If the error says no readable text or scanned PDF, add a hint: "Scanned PDFs are not supported yet. Upload a text-based PDF."

- Download: call GET download, receive { url, expires_in: 60 }, open the URL immediately in a new tab. Never cache or store the URL.

- Delete: ConfirmDialog first. A document in processing returns 409; show "Try again in a moment".

**Fields available on a document**

- id, course_id, title, original_filename, document_type, file_size_bytes, academic_year, page_count, status, processing_error, uploaded_at, processed_at, created_at. The storage path is never sent.

**Errors to handle**

- 409 the same file is already uploaded to this course; 413 above 25 MB; 400 the file is not a real PDF or the field is missing; 503 file storage unavailable.

**Reuse later**

- Export a useReadyDocuments(courseId, type) hook. Chat (Stage 6) and practice generation (Stage 7) need at least one ready document; the past-paper form (Stage 4) needs ready or existing past_paper documents.

**Acceptance criteria**

- Upload a valid PDF, watch it move queued, processing, ready without a manual refresh.

- A duplicate upload, a non-PDF and an oversize file each show a clear message.

- A failed document can be retried and returns to the queue.

- Download opens the PDF; delete removes the row and the course overview count updates.
