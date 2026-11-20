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
});

// AI Goal-based study plan generation timeout (60s)
export const PLAN_GENERATE_TIMEOUT_MS = 60_000;
