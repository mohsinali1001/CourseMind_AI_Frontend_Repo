import { useState } from 'react';
import toast from 'react-hot-toast';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';

/**
 * CourseOverview - Overview card and real metadata stats for the selected course.
 */
export default function CourseOverview({
    course,
    onEdit,
    onNavigateToMaterials,
}) {
    const { id, course_code, semester, description, created_at, updated_at } = course;
    const [copied, setCopied] = useState(false);

    const handleCopyId = () => {
        if (!id) return;
        navigator.clipboard?.writeText(id);
        setCopied(true);
        toast.success('Course UUID copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="course-overview-section">
            <div className="row g-4 mb-4">
                {/* Main Description & Syllabus Overview */}
                <div className="col-12 col-lg-8">
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-5 h-100 d-flex flex-column">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <div className="d-flex align-items-center gap-2">
                                <span className="icon-tile icon-tile--primary" style={{ width: '2.5rem', height: '2.5rem', fontSize: '1.1rem' }}>
                                    <i className="bi bi-book-half" aria-hidden="true" />
                                </span>
                                <div>
                                    <h2 className="h5 fw-bold text-dark mb-0">Course Description & Syllabus</h2>
                                    <span className="text-secondary text-xs">Curriculum details and learning goals</span>
                                </div>
                            </div>
                            <Button
                                variant="white"
                                size="sm"
                                onClick={onEdit}
                                leftIcon={<i className="bi bi-pencil" aria-hidden="true" />}
                                className="px-2.5 py-1.5 text-xs rounded-2"
                            >
                                Edit Description
                            </Button>
                        </div>

                        <div className="text-secondary text-sm lh-lg my-3 flex-grow-1" style={{ whiteSpace: 'pre-wrap' }}>
                            {description?.trim() ? (
                                description
                            ) : (
                                <div className="p-4 rounded-3 bg-light border text-center text-muted">
                                    <i className="bi bi-card-text fs-3 d-block mb-2 text-secondary" aria-hidden="true" />
                                    <p className="mb-2 text-sm text-dark fw-semibold">No syllabus description added yet</p>
                                    <p className="text-xs text-secondary mb-3" style={{ maxWidth: '24rem', margin: '0 auto' }}>
                                        Add course objectives, grading criteria, and exam topics so you and your AI assistant have clear study direction.
                                    </p>
                                    <Button variant="white" size="sm" onClick={onEdit} className="px-3 py-1.5">
                                        Add Description
                                    </Button>
                                </div>
                            )}
                        </div>

                        {/* Bottom readiness hint */}
                        <div className="pt-3 border-top mt-auto d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                            <div className="d-flex align-items-center gap-2 text-xs text-secondary">
                                <i className="bi bi-shield-check text-success fs-6" aria-hidden="true" />
                                <span>Academic intelligence pipeline ready for study documents</span>
                            </div>
                            <Button
                                variant="gradient"
                                size="sm"
                                onClick={onNavigateToMaterials}
                                rightIcon={<i className="bi bi-arrow-right" aria-hidden="true" />}
                                className="px-3 py-1.5 rounded-3 text-xs"
                            >
                                View Materials
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Metadata & Academic Details */}
                <div className="col-12 col-lg-4">
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-4 h-100 d-flex flex-column justify-content-between">
                        <div>
                            <h3 className="h6 fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                                <i className="bi bi-info-circle text-primary" aria-hidden="true" />
                                <span>Academic Metadata</span>
                            </h3>

                            <div className="d-flex flex-column gap-3">
                                {/* Course Code Tile */}
                                <div className="p-3 rounded-3 bg-light border">
                                    <span className="text-muted text-xs text-uppercase fw-bold d-block mb-1">
                                        Course Code
                                    </span>
                                    <div className="d-flex align-items-center justify-content-between">
                                        <span className="text-dark fw-bold fs-6">
                                            {course_code || 'Not set'}
                                        </span>
                                        {course_code && (
                                            <Badge variant="primary" soft>
                                                Active
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                {/* Semester Tile */}
                                <div className="p-3 rounded-3 bg-light border">
                                    <span className="text-muted text-xs text-uppercase fw-bold d-block mb-1">
                                        Semester / Term
                                    </span>
                                    <span className="text-dark fw-bold fs-6">
                                        {semester || 'Not set'}
                                    </span>
                                </div>

                                {/* Timestamps Tile */}
                                <div className="p-3 rounded-3 bg-light border">
                                    <div className="row g-2">
                                        <div className="col-6">
                                            <span className="text-muted text-xs text-uppercase fw-bold d-block mb-0.5">
                                                Created
                                            </span>
                                            <span className="text-dark text-xs fw-semibold">
                                                {formatDate(created_at)}
                                            </span>
                                        </div>
                                        <div className="col-6">
                                            <span className="text-muted text-xs text-uppercase fw-bold d-block mb-0.5">
                                                Updated
                                            </span>
                                            <span className="text-dark text-xs fw-semibold">
                                                {updated_at ? formatRelativeTime(updated_at) : 'Never'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Unique Course Identifier Tile */}
                                <div className="p-3 rounded-3 bg-light border">
                                    <div className="d-flex align-items-center justify-content-between mb-1">
                                        <span className="text-muted text-xs text-uppercase fw-bold">
                                            Internal ID
                                        </span>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-link p-0 text-primary text-xs text-decoration-none"
                                            onClick={handleCopyId}
                                            title="Copy course UUID"
                                        >
                                            <i className={`bi ${copied ? 'bi-check2' : 'bi-clipboard'} me-1`} />
                                            {copied ? 'Copied' : 'Copy'}
                                        </button>
                                    </div>
                                    <span className="font-monospace text-xs text-muted text-truncate d-block" title={id}>
                                        {id}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="pt-3 mt-3 border-top text-xs text-muted">
                            <i className="bi bi-lock me-1 text-secondary" aria-hidden="true" />
                            Private workspace visible only to you.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
