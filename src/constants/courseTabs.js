import { COURSE_TAB } from '@/constants/routes';

/**
 * One entry per course workspace tab, in display order.
 * Drives the tab bar, the overview module cards and the placeholder pages.
 *
 * When a stage ships, replace its route in app/router.jsx with the real page.
 * Nothing in this file needs to change.
 */
export const COURSE_TABS = Object.freeze([
    {
        id: COURSE_TAB.OVERVIEW,
        path: COURSE_TAB.OVERVIEW,
        label: 'Overview',
        icon: 'bi-grid-1x2',
        iconVariant: 'primary',
    },
    {
        id: COURSE_TAB.DOCUMENTS,
        path: COURSE_TAB.DOCUMENTS,
        label: 'Documents',
        icon: 'bi-folder2-open',
        iconVariant: 'primary',
        title: 'Course documents',
        description:
            'Upload syllabi, lecture notes and past papers as PDF. CourseMind reads them so chat, practice and your study plan use your own material.',
    },
    {
        id: COURSE_TAB.SYLLABUS,
        path: COURSE_TAB.SYLLABUS,
        label: 'Syllabus',
        icon: 'bi-diagram-3',
        iconVariant: 'violet',
        title: 'Syllabus topics',
        description:
            'Build the topic tree for this course, group topics into units and set which topics must be learned before others.',
    },
    {
        id: COURSE_TAB.PAST_PAPERS,
        path: COURSE_TAB.PAST_PAPERS,
        label: 'Past Papers',
        icon: 'bi-journal-text',
        iconVariant: 'pink',
        title: 'Past-paper questions',
        description:
            'Record questions from earlier exams, review them and link each one to a syllabus topic to see which topics come up most.',
    },
    {
        id: COURSE_TAB.CHAT,
        path: COURSE_TAB.CHAT,
        label: 'AI Chat',
        icon: 'bi-stars',
        iconVariant: 'violet',
        title: 'AI study chat',
        description:
            'Ask questions about this course and get answers with citations to the pages of your uploaded documents.',
    },
    {
        id: COURSE_TAB.PRACTICE,
        path: COURSE_TAB.PRACTICE,
        label: 'Practice',
        icon: 'bi-lightning-charge',
        iconVariant: 'pink',
        title: 'Practice questions',
        description:
            'Generate multiple-choice questions from your documents, practise by topic and see your accuracy improve.',
    },
    {
        id: COURSE_TAB.QUIZ_DUEL,
        path: COURSE_TAB.QUIZ_DUEL,
        label: 'Quiz Duel',
        icon: 'bi-grid-3x3-gap',
        iconVariant: 'blue',
        title: 'Quiz duel',
        description:
            'Play Tic-Tac-Toe against the AI. Answer a question correctly to claim a square.',
    },
    {
        id: COURSE_TAB.INSIGHTS,
        path: COURSE_TAB.INSIGHTS,
        label: 'Insights',
        icon: 'bi-graph-up-arrow',
        iconVariant: 'blue',
        title: 'Topic insights',
        description:
            'See which topics are weak, which appear most often in past papers and which you have not practised lately.',
    },
    {
        id: COURSE_TAB.STUDY_PLAN,
        path: COURSE_TAB.STUDY_PLAN,
        label: 'Study Plan',
        icon: 'bi-calendar-check',
        iconVariant: 'primary',
        title: 'Study plan',
        description:
            'Get a day-by-day plan that covers the most important topics before your exam date.',
    },
]);

export const getCourseTab = (id) => COURSE_TABS.find((tab) => tab.id === id) ?? null;
