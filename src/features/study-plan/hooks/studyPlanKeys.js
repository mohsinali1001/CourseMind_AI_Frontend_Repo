/**
 * React Query key factory for Study Plan and AI Agent Advisor (Stage 8)
 */
export const studyPlanKeys = {
    all: ['study-plan'],
    course: (courseId) => ['study-plan', courseId],
    current: (courseId) => ['study-plan', courseId, 'current'],
    advisor: (courseId) => ['study-plan', courseId, 'advisor'],
    activity: (courseId, limit = 30) => [...studyPlanKeys.all, 'activity', courseId, limit],
};

export default studyPlanKeys;
