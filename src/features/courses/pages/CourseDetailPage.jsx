import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ErrorState from '@/components/shared/ErrorState';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import CourseDashboardHeader from '../components/CourseDashboardHeader';
import CourseFeatureNavigation from '../components/CourseFeatureNavigation';
import CourseOverview from '../components/CourseOverview';
import StudyMaterialsSection from '../components/StudyMaterialsSection';
import CourseFeatureCard from '../components/CourseFeatureCard';
import CourseFormModal from '../components/CourseFormModal';
import FeatureComingSoon from '../components/FeatureComingSoon';
import { useCourse } from '../hooks/useCourse';
import { useUpdateCourse, useDeleteCourse } from '../hooks/useCourseMutations';
import { ROUTES } from '@/constants/routes';

/**
 * CourseDetailPage - Complete Academic Workspace Dashboard for an individual course.
 * Dynamically binds to the selected course via route parameter, providing an overview,
 * study material organization, and entry points for AI, syllabus, past-paper, and practice modules.
 */
export default function CourseDetailPage() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    // Active navigation tab
    const [activeTab, setActiveTab] = useState('overview');

    // Modals
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [comingSoonFeature, setComingSoonFeature] = useState(null);

    // Dynamic course data from TanStack Query & API
    const { course, isLoading, isError, error, refetch } = useCourse(courseId);

    // Mutations
    const updateMutation = useUpdateCourse();
    const deleteMutation = useDeleteCourse();

    const handleEditSubmit = async (payload) => {
        if (!course?.id) return;
        await updateMutation.mutateAsync({ id: course.id, changes: payload });
    };

    const handleDeleteConfirm = async () => {
        if (!course?.id) return;
        await deleteMutation.mutateAsync(course.id);
        setIsDeleteDialogOpen(false);
        navigate(ROUTES.COURSES, { replace: true });
    };

    // Features metadata for coming soon modal
    const featureMetadata = {
        upload_syllabus: {
            title: 'Syllabus Document Processing',
            phase: 'Phase 5: Document Management',
            icon: 'bi-journal-check',
            iconVariant: 'primary',
            description:
                'In Phase 5, you will be able to upload official PDF syllabus documents. CourseMind AI will extract topic trees, mark distributions, and textbook references automatically.',
            highlights: [
                'Automated curriculum tree parsing',
                'Exam date & weightage recognition',
                'Alignment with university guidelines',
            ],
        },
        upload_lecture: {
            title: 'Lecture Slides & Notes Upload',
            phase: 'Phase 5: Document Management',
            icon: 'bi-file-earmark-slides',
            iconVariant: 'violet',
            description:
                'In Phase 5, you will be able to upload slide decks, weekly lecture notes, and professor handouts. Content is chunked and embedded for pinpoint AI search.',
            highlights: [
                'Slide-by-slide semantic indexing',
                'Key concept summaries per lecture',
                'Zero-hallucination citation grounding',
            ],
        },
        upload_past_paper: {
            title: 'Past-Paper Document Processing',
            phase: 'Phase 5 & 7: Exam Intelligence',
            icon: 'bi-mortarboard',
            iconVariant: 'pink',
            description:
                'In upcoming phases, you will be able to upload past university examinations. The platform parses questions, sub-parts, and marking schemes.',
            highlights: [
                'Automated question and sub-part extraction',
                'Topic recurrence and frequency mapping',
                'Predictive exam pattern analysis',
            ],
        },
        ai_assistant: {
            title: 'Course AI Study Assistant',
            phase: 'Phase 6: AI Chat & Reasoning',
            icon: 'bi-stars',
            iconVariant: 'primary',
            description:
                'The AI Study Assistant is calibrated strictly to this course. It answers questions using only your verified course materials with page and slide citations.',
            highlights: [
                'Contextual Q&A grounded in uploaded slides',
                'Direct document page and paragraph citations',
                'Step-by-step problem and mathematical derivations',
            ],
        },
        syllabus_topics: {
            title: 'Syllabus Topic Management',
            phase: 'Phase 6: Topic Modeling',
            icon: 'bi-list-check',
            iconVariant: 'violet',
            description:
                'Review and customize topics extracted from your syllabus. Track your study coverage and map topics to past exam questions.',
            highlights: [
                'Visual topic hierarchy & module groupings',
                'Custom topic addition and renaming',
                'Topic-wise revision status tracking',
            ],
        },
        past_papers: {
            title: 'Past-Paper Trend Analysis',
            phase: 'Phase 7: Exam Pattern Analytics',
            icon: 'bi-journal-text',
            iconVariant: 'primary',
            description:
                'Discover which topics recur most frequently across previous exams. View exact exam questions organized by syllabus topic.',
            highlights: [
                'Historical question frequency charts',
                'High-yield topic identification',
                'Direct link from question to syllabus topic',
            ],
        },
        practice_mcqs: {
            title: 'Smart Practice & MCQ Generator',
            phase: 'Phase 8: Practice Engine',
            icon: 'bi-lightning-charge',
            iconVariant: 'pink',
            description:
                'Generate topic-specific practice quizzes from your course material. Receive immediate feedback, detailed rationales, and performance heatmaps.',
            highlights: [
                'AI-generated quizzes aligned with course materials',
                'Instant explanations and citations for every answer',
                'Weak-topic identification and targeted revision',
            ],
        },
    };

    const openComingSoon = (featureKey) => {
        setComingSoonFeature(featureMetadata[featureKey] || featureMetadata.ai_assistant);
    };

    // Loading State
    if (isLoading) {
        return (
            <div className="course-dashboard-loading" aria-busy="true" aria-label="Loading course workspace">
                <div className="placeholder-glow mb-4">
                    <span className="placeholder col-2 mb-2 rounded" style={{ height: 14 }} />
                    <h1 className="placeholder col-5 mb-2 rounded" style={{ height: 32 }} />
                    <span className="placeholder col-4 rounded" style={{ height: 16 }} />
                </div>
                <div className="d-flex gap-2 mb-4">
                    <span className="placeholder col-2 rounded-3" style={{ height: 38 }} />
                    <span className="placeholder col-2 rounded-3" style={{ height: 38 }} />
                    <span className="placeholder col-2 rounded-3" style={{ height: 38 }} />
                </div>
                <div className="row g-4">
                    <div className="col-12 col-lg-8">
                        <div className="card border-0 shadow-sm rounded-4 p-5 bg-white placeholder-glow" style={{ height: 280 }}>
                            <span className="placeholder col-8 mb-3 rounded" style={{ height: 22 }} />
                            <span className="placeholder col-12 mb-2 rounded" style={{ height: 16 }} />
                            <span className="placeholder col-10 mb-2 rounded" style={{ height: 16 }} />
                            <span className="placeholder col-6 rounded" style={{ height: 16 }} />
                        </div>
                    </div>
                    <div className="col-12 col-lg-4">
                        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white placeholder-glow" style={{ height: 280 }}>
                            <span className="placeholder col-6 mb-3 rounded" style={{ height: 20 }} />
                            <span className="placeholder col-12 mb-2 rounded" style={{ height: 40 }} />
                            <span className="placeholder col-12 mb-2 rounded" style={{ height: 40 }} />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Error & Not Found States
    if (isError || !course) {
        const isNotFound = error?.response?.status === 404;
        return (
            <div className="course-dashboard-error">
                <ErrorState
                    title={isNotFound ? 'Course Not Found' : 'Could not load course workspace'}
                    message={
                        isNotFound
                            ? 'The requested course does not exist or you do not have permission to access it.'
                            : error?.message || 'Unable to retrieve course details from the server.'
                    }
                    onRetry={isNotFound ? undefined : refetch}
                    retryLabel="Retry"
                />
                <div className="text-center mt-3">
                    <Link to={ROUTES.COURSES} className="btn btn-sm btn-white px-3 py-2 text-decoration-none">
                        &larr; Back to My Courses
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="course-dashboard-page">
            {/* Academic Course Header */}
            <CourseDashboardHeader
                course={course}
                onEdit={() => setIsEditModalOpen(true)}
                onDelete={() => setIsDeleteDialogOpen(true)}
            />

            {/* Contextual Feature Navigation Tabs */}
            <CourseFeatureNavigation
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            {/* TAB CONTENT: Overview & Syllabus */}
            {activeTab === 'overview' && (
                <div className="course-tab-content">
                    {/* Course Overview & Metadata */}
                    <CourseOverview
                        course={course}
                        onEdit={() => setIsEditModalOpen(true)}
                        onNavigateToMaterials={() => setActiveTab('materials')}
                    />

                    {/* Study Materials Summary */}
                    <StudyMaterialsSection
                        onTriggerUpload={(cat) => openComingSoon(`upload_${cat.type}`)}
                    />

                    {/* Academic Intelligence Modules Grid */}
                    <div className="academic-modules-section mt-5 mb-4">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <div>
                                <h2 className="h5 fw-bold text-dark mb-0">Academic Intelligence Modules</h2>
                                <span className="text-secondary text-xs">
                                    Integrated AI tutor, syllabus analysis, and exam preparation engines
                                </span>
                            </div>
                        </div>

                        <div className="row g-4">
                            {/* AI Assistant - Featured Spotlight */}
                            <div className="col-12 col-md-6 col-xl-3">
                                <CourseFeatureCard
                                    featured
                                    title="AI Study Assistant"
                                    subtitle="Course-Trained Tutor"
                                    description="Ask questions and receive instant answers grounded in your course slides and readings."
                                    icon="bi-stars"
                                    iconVariant="primary"
                                    phaseBadge="Phase 6"
                                    highlights={[
                                        'Verified slide citations',
                                        'Equation & concept solver',
                                        'Continuous study context',
                                    ]}
                                    actionLabel="Launch Assistant"
                                    actionIcon="bi-arrow-right"
                                    onAction={() => openComingSoon('ai_assistant')}
                                />
                            </div>

                            {/* Syllabus Topics */}
                            <div className="col-12 col-md-6 col-xl-3">
                                <CourseFeatureCard
                                    title="Syllabus Topics"
                                    subtitle="Curriculum Tree"
                                    description="Explore parsed syllabus topics, learning objectives, and custom study schedules."
                                    icon="bi-list-check"
                                    iconVariant="violet"
                                    phaseBadge="Phase 6"
                                    highlights={[
                                        'Automated topic extraction',
                                        'Coverage progression',
                                        'Custom topic editing',
                                    ]}
                                    actionLabel="Explore Topics"
                                    actionIcon="bi-arrow-right"
                                    onAction={() => openComingSoon('syllabus_topics')}
                                />
                            </div>

                            {/* Past-Paper Analysis */}
                            <div className="col-12 col-md-6 col-xl-3">
                                <CourseFeatureCard
                                    title="Past-Paper Analysis"
                                    subtitle="Exam Intelligence"
                                    description="Review previous university exam questions mapped directly to syllabus topics."
                                    icon="bi-journal-text"
                                    iconVariant="primary"
                                    phaseBadge="Phase 7"
                                    highlights={[
                                        'Historical topic frequency',
                                        'Recurring question patterns',
                                        'Direct question-topic links',
                                    ]}
                                    actionLabel="View Exam Trends"
                                    actionIcon="bi-arrow-right"
                                    onAction={() => openComingSoon('past_papers')}
                                />
                            </div>

                            {/* Practice & Performance */}
                            <div className="col-12 col-md-6 col-xl-3">
                                <CourseFeatureCard
                                    title="Practice & MCQs"
                                    subtitle="Smart Self-Testing"
                                    description="Generate targeted MCQs with answer rationales and topic-level mastery scoring."
                                    icon="bi-lightning-charge"
                                    iconVariant="pink"
                                    phaseBadge="Phase 8"
                                    highlights={[
                                        'Custom topic-based quizzes',
                                        'Instant detailed rationales',
                                        'Topic mastery diagnostics',
                                    ]}
                                    actionLabel="Start Practice"
                                    actionIcon="bi-arrow-right"
                                    onAction={() => openComingSoon('practice_mcqs')}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB CONTENT: Study Materials */}
            {activeTab === 'materials' && (
                <div className="course-tab-content">
                    <StudyMaterialsSection
                        onTriggerUpload={(cat) => openComingSoon(`upload_${cat.type}`)}
                    />
                </div>
            )}

            {/* TAB CONTENT: AI Assistant */}
            {activeTab === 'assistant' && (
                <div className="course-tab-content">
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-5 text-center">
                        <div
                            className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                            style={{ width: 68, height: 68 }}
                        >
                            <i className="bi bi-stars fs-1 text-primary" aria-hidden="true" />
                        </div>
                        <span className="badge badge-soft-violet text-xs px-3 py-1.5 rounded-pill mb-2 align-self-center">
                            Phase 6 AI Architecture
                        </span>
                        <h2 className="h4 fw-bold text-dark mb-2">Course AI Study Assistant</h2>
                        <p className="text-secondary text-sm mx-auto mb-4" style={{ maxWidth: '34rem' }}>
                            A dedicated AI tutor trained strictly on <strong>{course.title}</strong> materials.
                            Ask questions, clarify difficult concepts, and get answers backed by slide and page citations.
                        </p>
                        <div className="d-flex justify-content-center gap-2">
                            <button
                                type="button"
                                className="btn btn-gradient btn-sm px-4 py-2 rounded-3 shadow-sm"
                                onClick={() => openComingSoon('ai_assistant')}
                            >
                                <i className="bi bi-info-circle me-1.5" aria-hidden="true" />
                                <span>Preview AI Features</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB CONTENT: Syllabus Topics */}
            {activeTab === 'topics' && (
                <div className="course-tab-content">
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-5 text-center">
                        <div
                            className="badge-soft-violet rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                            style={{ width: 68, height: 68 }}
                        >
                            <i className="bi bi-list-check fs-1 text-primary" aria-hidden="true" />
                        </div>
                        <span className="badge badge-soft-neutral text-xs px-3 py-1.5 rounded-pill mb-2 align-self-center">
                            Phase 6 Curriculum Intelligence
                        </span>
                        <h2 className="h4 fw-bold text-dark mb-2">Syllabus Topic Breakdown</h2>
                        <p className="text-secondary text-sm mx-auto mb-4" style={{ maxWidth: '34rem' }}>
                            Once your syllabus document is uploaded in Phase 5, topics and sub-topics will be
                            extracted automatically. You can customize topics and map them to exam questions.
                        </p>
                        <div className="d-flex justify-content-center gap-2">
                            <button
                                type="button"
                                className="btn btn-white btn-sm px-4 py-2 rounded-3 shadow-sm"
                                onClick={() => openComingSoon('syllabus_topics')}
                            >
                                <i className="bi bi-info-circle me-1.5" aria-hidden="true" />
                                <span>View Topic Capabilities</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB CONTENT: Past Papers */}
            {activeTab === 'past-papers' && (
                <div className="course-tab-content">
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-5 text-center">
                        <div
                            className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                            style={{ width: 68, height: 68 }}
                        >
                            <i className="bi bi-journal-text fs-1 text-primary" aria-hidden="true" />
                        </div>
                        <span className="badge badge-soft-neutral text-xs px-3 py-1.5 rounded-pill mb-2 align-self-center">
                            Phase 7 Exam Analytics
                        </span>
                        <h2 className="h4 fw-bold text-dark mb-2">Past-Paper Analysis Hub</h2>
                        <p className="text-secondary text-sm mx-auto mb-4" style={{ maxWidth: '34rem' }}>
                            Upload previous exam papers to unlock frequency heatmaps, recurring question patterns,
                            and targeted exam revision lists for <strong>{course.title}</strong>.
                        </p>
                        <div className="d-flex justify-content-center gap-2">
                            <button
                                type="button"
                                className="btn btn-white btn-sm px-4 py-2 rounded-3 shadow-sm"
                                onClick={() => openComingSoon('past_papers')}
                            >
                                <i className="bi bi-info-circle me-1.5" aria-hidden="true" />
                                <span>View Exam Intelligence Roadmap</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB CONTENT: Practice & MCQs */}
            {activeTab === 'practice' && (
                <div className="course-tab-content">
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-5 text-center">
                        <div
                            className="badge-soft-pink rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                            style={{ width: 68, height: 68 }}
                        >
                            <i className="bi bi-lightning-charge fs-1 text-danger" aria-hidden="true" />
                        </div>
                        <span className="badge badge-soft-neutral text-xs px-3 py-1.5 rounded-pill mb-2 align-self-center">
                            Phase 8 Practice Engine
                        </span>
                        <h2 className="h4 fw-bold text-dark mb-2">Smart Practice & MCQs</h2>
                        <p className="text-secondary text-sm mx-auto mb-4" style={{ maxWidth: '34rem' }}>
                            Practice generated exam-style MCQs calibrated to your specific course curriculum.
                            Track topic-level accuracy without guesswork.
                        </p>
                        <div className="d-flex justify-content-center gap-2">
                            <button
                                type="button"
                                className="btn btn-white btn-sm px-4 py-2 rounded-3 shadow-sm"
                                onClick={() => openComingSoon('practice_mcqs')}
                            >
                                <i className="bi bi-info-circle me-1.5" aria-hidden="true" />
                                <span>View Practice Capabilities</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Reusable Course Edit Modal */}
            <CourseFormModal
                show={isEditModalOpen}
                course={course}
                onHide={() => setIsEditModalOpen(false)}
                onSubmit={handleEditSubmit}
                isLoading={updateMutation.isPending}
            />

            {/* Reusable Course Delete Confirmation Dialog */}
            <ConfirmDialog
                show={isDeleteDialogOpen}
                onHide={() => setIsDeleteDialogOpen(false)}
                onConfirm={handleDeleteConfirm}
                title="Delete Course"
                message="Are you sure you want to delete this course? This action is permanent and cannot be undone."
                itemTitle={`${course.course_code ? `[${course.course_code}] ` : ''}${course.title}`}
                confirmText="Delete Course"
                confirmVariant="danger"
                isLoading={deleteMutation.isPending}
            />

            {/* Upcoming Roadmap Feature Modal */}
            <FeatureComingSoon
                show={Boolean(comingSoonFeature)}
                feature={comingSoonFeature}
                onHide={() => setComingSoonFeature(null)}
            />
        </div>
    );
}
