import { Link } from 'react-router-dom';
import Badge from '@/components/ui/Badge';
import { COURSE_TABS } from '@/constants/courseTabs';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { useDocumentCount } from '@/features/documents/hooks/useDocumentCount';

/**
 * CourseModuleGrid - One card per study tool, each linking to its tab.
 * Cards describe the tool. A count is shown only for tools that have real data (documents, from Stage 2).
 */
export default function CourseModuleGrid({ courseId, hasExamDate }) {
    const modules = COURSE_TABS.filter((tab) => tab.id !== COURSE_TAB.OVERVIEW);
    const { count: documentCount } = useDocumentCount(courseId);

    return (
        <div className="row g-4">
            {modules.map((tab) => {
                const needsExamDate = tab.id === COURSE_TAB.STUDY_PLAN && !hasExamDate;

                return (
                    <div key={tab.id} className="col-12 col-md-6 col-xl-4">
                        <Link
                            to={coursePath(courseId, tab.path)}
                            className="module-card card card-interactive h-100 text-decoration-none"
                        >
                            <div className="card-body p-4 d-flex flex-column">
                                <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                                    <span className={`icon-tile icon-tile--${tab.iconVariant}`}>
                                        <i className={`bi ${tab.icon}`} aria-hidden="true" />
                                    </span>
                                    {tab.id === COURSE_TAB.DOCUMENTS && documentCount !== null && (
                                        <Badge variant="neutral" soft className="text-xs">
                                            {documentCount} {documentCount === 1 ? 'document' : 'documents'}
                                        </Badge>
                                    )}
                                    {needsExamDate && (
                                        <Badge variant="warning" soft className="text-xs">
                                            Needs exam date
                                        </Badge>
                                    )}
                                </div>

                                <h3 className="h6 fw-bold text-dark mb-2">{tab.title}</h3>
                                <p className="text-secondary text-sm mb-4 flex-grow-1">{tab.description}</p>

                                <span className="module-card__cta">
                                    Open {tab.label}
                                    <i className="bi bi-arrow-right" aria-hidden="true" />
                                </span>
                            </div>
                        </Link>
                    </div>
                );
            })}
        </div>
    );
}
