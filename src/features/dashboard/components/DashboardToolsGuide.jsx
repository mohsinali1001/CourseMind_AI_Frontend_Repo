import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';

const PLATFORM_MODULES = [
    {
        id: COURSE_TAB.DOCUMENTS,
        title: 'Document Hub',
        badge: 'RAG Ingestion',
        icon: 'bi-folder2-open',
        variant: 'primary',
        desc: 'Upload syllabi and lecture slides for deep AI parsing.',
    },
    {
        id: COURSE_TAB.SYLLABUS,
        title: 'Syllabus Tree',
        badge: 'Prerequisites',
        icon: 'bi-diagram-3',
        variant: 'violet',
        desc: 'Organize topics, units, and learning dependencies.',
    },
    {
        id: COURSE_TAB.PAST_PAPERS,
        title: 'Past Papers',
        badge: 'Exam Tracking',
        icon: 'bi-journal-text',
        variant: 'pink',
        desc: 'Archive exam questions and map them to syllabus topics.',
    },
    {
        id: COURSE_TAB.CHAT,
        title: 'AI Study Chat',
        badge: 'Grounded RAG',
        icon: 'bi-stars',
        variant: 'violet',
        desc: 'Ask questions with exact lecture document citations.',
    },
    {
        id: COURSE_TAB.PRACTICE,
        title: 'MCQ Practice',
        badge: 'Scored Sessions',
        icon: 'bi-lightning-charge',
        variant: 'pink',
        desc: 'Generate topic questions and run scored practice tests.',
    },
    {
        id: COURSE_TAB.QUIZ_DUEL,
        title: 'Quiz Duel',
        badge: 'Minimax AI',
        icon: 'bi-grid-3x3-gap',
        variant: 'blue',
        desc: 'Play 3×3 Tic-Tac-Toe duels against optimal minimax play.',
    },
    {
        id: COURSE_TAB.INSIGHTS,
        title: 'Topic Insights',
        badge: 'Analytics',
        icon: 'bi-graph-up-arrow',
        variant: 'blue',
        desc: 'Track accuracy, question frequency, and weak spots.',
    },
    {
        id: COURSE_TAB.STUDY_PLAN,
        title: 'Study Plan',
        badge: 'Agents & BFS',
        icon: 'bi-calendar-check',
        variant: 'primary',
        desc: 'Autonomous agent revision orders and day-by-day agenda.',
    },
];

/**
 * DashboardToolsGuide - Comprehensive showcase of the 8 academic prep modules.
 */
export default function DashboardToolsGuide({ courses = [] }) {
    const defaultCourseId = courses[0]?.id || null;

    return (
        <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-5 mb-4 dashboard-tools-guide">
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <span className="badge badge-soft-primary rounded-pill px-2.5 py-1 text-2xs fw-semibold">
                            Full Prep Ecosystem
                        </span>
                        <span className="text-secondary text-2xs">
                            • 8 Integrated Study Engines
                        </span>
                    </div>
                    <h3 className="h5 fw-bold text-dark mb-1">
                        Complete Academic Intelligence Journey
                    </h3>
                    <p className="text-secondary text-xs mb-0">
                        Everything you need from lecture ingestion to final exam mastery.
                    </p>
                </div>

                {defaultCourseId && (
                    <Link
                        to={coursePath(defaultCourseId, COURSE_TAB.OVERVIEW)}
                        className="btn btn-white btn-sm px-3.5 py-2 rounded-3 text-secondary border border-light-subtle shadow-2xs text-decoration-none align-self-start align-self-md-center text-nowrap d-inline-flex align-items-center gap-1.5"
                    >
                        <span>Open Active Course</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                )}
            </div>

            <div className="row g-3">
                {PLATFORM_MODULES.map((mod) => {
                    const targetUrl = defaultCourseId
                        ? coursePath(defaultCourseId, mod.id)
                        : null;

                    return (
                        <div key={mod.id} className="col-12 col-sm-6 col-lg-3">
                            <div className="p-3.5 rounded-3 bg-light border border-light-subtle h-100 d-flex flex-column justify-content-between transition-all hover-border-primary shadow-2xs">
                                <div>
                                    <div className="d-flex align-items-center justify-content-between mb-2">
                                        <span className={`icon-tile icon-tile--${mod.variant}`} style={{ width: '2.25rem', height: '2.25rem', fontSize: '1rem' }}>
                                            <i className={`bi ${mod.icon}`} aria-hidden="true" />
                                        </span>
                                        <span className="badge bg-white text-secondary border border-light-subtle rounded-pill text-3xs px-2 py-0.5">
                                            {mod.badge}
                                        </span>
                                    </div>
                                    <div className="fw-bold text-xs text-dark mb-1">
                                        {mod.title}
                                    </div>
                                    <p className="text-secondary text-2xs mb-0" style={{ lineHeight: 1.45 }}>
                                        {mod.desc}
                                    </p>
                                </div>

                                {targetUrl && (
                                    <div className="pt-2 mt-2 border-top border-light-subtle">
                                        <Link
                                            to={targetUrl}
                                            className="text-primary text-3xs fw-semibold text-decoration-none d-inline-flex align-items-center gap-1 hover-primary"
                                        >
                                            <span>Launch tool</span>
                                            <i className="bi bi-chevron-right" aria-hidden="true" />
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
