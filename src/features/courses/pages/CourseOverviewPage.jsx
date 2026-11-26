import { Link } from 'react-router-dom';
import CourseOverview from '../components/CourseOverview';
import CourseModuleGrid from '../components/CourseModuleGrid';
import CourseDashboardStats from '../components/CourseDashboardStats';
import CourseMasteryCard from '../components/CourseMasteryCard';
import CourseTaskProgressCard from '../components/CourseTaskProgressCard';
import CoursePracticeCard from '../components/CoursePracticeCard';
import CourseTopicProgressTable from '../components/CourseTopicProgressTable';
import { useCourseWorkspace } from '../hooks/useCourseWorkspace';
import { useCourseDashboard } from '../hooks/useCourseDashboard';
import { COURSE_TAB, coursePath } from '@/constants/routes';

/** Overview tab: readiness dashboard, study tools, and course details. */
export default function CourseOverviewPage() {
    const { course, openEdit } = useCourseWorkspace();
    const {
        data: dashboard,
        isLoading: isDashboardLoading,
        isFetching: isDashboardFetching,
        isError: isDashboardError,
        error: dashboardError,
        refetch: refetchDashboard,
    } = useCourseDashboard(course?.id);

    const isEmptyCourse =
        !isDashboardLoading &&
        !isDashboardError &&
        Boolean(dashboard) &&
        (dashboard?.coverage?.total_topics ?? 0) === 0 &&
        (dashboard?.practice?.total_questions ?? 0) === 0 &&
        (dashboard?.revision?.total_tasks ?? 0) === 0;

    return (
        <div className="course-tab-content d-flex flex-column gap-4">
            {/* Top 4-Card KPI Summary Strip */}
            <CourseDashboardStats
                dashboard={dashboard}
                isLoading={isDashboardLoading}
            />

            {/* Empty Course Onboarding Card */}
            {isEmptyCourse && (
                <section className="course-empty-onboarding">
                    <div className="course-empty-onboarding__icon mx-auto mb-3" aria-hidden="true">
                        <i className="bi bi-compass" />
                    </div>
                    <h2 className="h6 fw-bold text-dark mb-1">
                        Set up your course workspace
                    </h2>
                    <p className="text-secondary text-xs mx-auto mb-3" style={{ maxWidth: '34rem' }}>
                        Upload your syllabus and study materials, then run your first practice session to populate course coverage, topic mastery, and study plan progress.
                    </p>
                    <div className="d-flex flex-wrap align-items-center justify-content-center gap-2.5">
                        <Link
                            to={coursePath(course.id, COURSE_TAB.DOCUMENTS)}
                            className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1.5 course-dash-btn"
                        >
                            <i className="bi bi-cloud-arrow-up" aria-hidden="true" />
                            <span>Upload Syllabus &amp; Materials</span>
                        </Link>
                        <Link
                            to={coursePath(course.id, COURSE_TAB.SYLLABUS)}
                            className="btn btn-sm btn-white border border-light-subtle text-dark d-inline-flex align-items-center gap-1.5 course-dash-btn"
                        >
                            <i className="bi bi-diagram-3" aria-hidden="true" />
                            <span>Go to Syllabus</span>
                        </Link>
                    </div>
                </section>
            )}

            {/* 2-Column Readiness Grid: Mastery Breakdown (left) + Plan & Practice (right) */}
            <div className="row g-4">
                <div className="col-12 col-lg-6">
                    <CourseMasteryCard
                        courseId={course.id}
                        mastery={dashboard?.mastery}
                        isLoading={isDashboardLoading}
                        isFetching={isDashboardFetching}
                        isError={isDashboardError}
                        error={dashboardError}
                        onRetry={() => refetchDashboard()}
                    />
                </div>
                <div className="col-12 col-lg-6 d-flex flex-column gap-4">
                    <CourseTaskProgressCard
                        courseId={course.id}
                        revision={dashboard?.revision}
                        isLoading={isDashboardLoading}
                        isError={isDashboardError}
                        error={dashboardError}
                        onRetry={() => refetchDashboard()}
                    />
                    <CoursePracticeCard
                        courseId={course.id}
                        practice={dashboard?.practice}
                        isLoading={isDashboardLoading}
                        isError={isDashboardError}
                        error={dashboardError}
                        onRetry={() => refetchDashboard()}
                    />
                </div>
            </div>

            {/* Per-Topic Progress & Mastery Table */}
            <CourseTopicProgressTable
                courseId={course.id}
                topics={dashboard?.topics ?? []}
                isLoading={isDashboardLoading}
                isError={isDashboardError}
                error={dashboardError}
                onRetry={() => refetchDashboard()}
            />

            <section className="workspace-banner">
                <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
                    <div className="d-flex align-items-start gap-3">
                        <span className="icon-tile icon-tile--primary">
                            <i className="bi bi-cloud-arrow-up" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 className="h5 fw-bold mb-1">Start with your course material</h2>
                            <p className="text-secondary text-sm mb-0" style={{ maxWidth: '40rem' }}>
                                Upload your syllabus, lecture notes and past papers. CourseMind reads them so
                                chat answers, practice questions and your study plan come from your own
                                material.
                            </p>
                        </div>
                    </div>

                    <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                        <Link
                            to={coursePath(course.id, COURSE_TAB.DOCUMENTS)}
                            className="btn btn-gradient"
                        >
                            <i className="bi bi-upload me-2" aria-hidden="true" />
                            Upload documents
                        </Link>
                        <Link
                            to={coursePath(course.id, COURSE_TAB.SYLLABUS)}
                            className="btn btn-white"
                        >
                            Add topics
                        </Link>
                    </div>
                </div>
            </section>

            <section aria-labelledby="study-tools-heading">
                <div className="mb-3">
                    <h2 id="study-tools-heading" className="h5 fw-bold mb-1">
                        Study tools
                    </h2>
                    <p className="text-secondary text-sm mb-0">
                        Everything you can do in this course.
                    </p>
                </div>
                <CourseModuleGrid courseId={course.id} hasExamDate={Boolean(course.exam_date)} />
            </section>

            <CourseOverview course={course} onEdit={openEdit} />
        </div>
    );
}
