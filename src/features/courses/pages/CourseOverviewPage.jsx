import { Link } from 'react-router-dom';
import CourseOverview from '../components/CourseOverview';
import CourseModuleGrid from '../components/CourseModuleGrid';
import { useCourseWorkspace } from '../hooks/useCourseWorkspace';
import { COURSE_TAB, coursePath } from '@/constants/routes';

/** Overview tab: where to start, the study tools, and the course details. */
export default function CourseOverviewPage() {
    const { course, openEdit } = useCourseWorkspace();

    return (
        <div className="course-tab-content d-flex flex-column gap-4">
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
