/**
 * Study Plan & AI Agent Advisor Constants (Stage 8)
 */

export const STUDY_PLAN_STATUS = Object.freeze({
    ACTIVE: 'active',
    ARCHIVED: 'archived',
});

export const ALERT_TYPE = Object.freeze({
    WEAK_TOPIC: 'weak_topic',
    FAILED_DOCUMENT: 'failed_document',
});

export const REMINDER_REASON = Object.freeze({
    NO_PRACTICE_HISTORY: 'no_practice_history',
    INACTIVE_TOPIC: 'inactive_topic',
});

export const STUDY_VIEW_MODE = Object.freeze({
    ADVISOR: 'advisor',
    SCHEDULE: 'schedule',
    ACTIVITY: 'activity',
});

export const ACTIVITY_TYPE = Object.freeze({
    PRACTICE_SESSION: 'practice_session',
    REVISION_TASK: 'revision_task',
});

export const PLAN_ITEM_STATUS = Object.freeze({
    PENDING: 'pending',
    DONE: 'done',
    SKIPPED: 'skipped',
    RESCHEDULED: 'rescheduled',
});

export const PLAN_TASK_TYPE = Object.freeze({
    REVIEW: 'review',
    SOLVE: 'solve',
    REVISIT_MISTAKES: 'revisit_mistakes',
});

export const PLAN_TASK_TYPE_META = Object.freeze({
    [PLAN_TASK_TYPE.REVIEW]: {
        label: 'Review',
        icon: 'bi-book',
        badgeClass: 'study-task-badge--review',
    },
    [PLAN_TASK_TYPE.SOLVE]: {
        label: 'Solve',
        icon: 'bi-pencil-square',
        badgeClass: 'study-task-badge--solve',
    },
    [PLAN_TASK_TYPE.REVISIT_MISTAKES]: {
        label: 'Revisit mistakes',
        icon: 'bi-arrow-counterclockwise',
        badgeClass: 'study-task-badge--revisit',
    },
});

// AI Goal-based study plan generation timeout (60s)
export const PLAN_GENERATE_TIMEOUT_MS = 60_000;
