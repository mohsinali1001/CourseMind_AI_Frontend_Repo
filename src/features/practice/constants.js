/**
 * Practice Constants for Stage 7
 */

export const DIFFICULTY = Object.freeze({
    EASY: 'easy',
    MEDIUM: 'medium',
    HARD: 'hard',
});

export const DIFFICULTY_LABELS = Object.freeze({
    [DIFFICULTY.EASY]: 'Easy',
    [DIFFICULTY.MEDIUM]: 'Medium',
    [DIFFICULTY.HARD]: 'Hard',
});

export const DIFFICULTY_BADGES = Object.freeze({
    [DIFFICULTY.EASY]: 'badge-soft-success',
    [DIFFICULTY.MEDIUM]: 'badge-soft-warning',
    [DIFFICULTY.HARD]: 'badge-soft-danger',
});

export const MIN_QUESTIONS_GEN = 1;
export const MAX_QUESTIONS_GEN = 20;
export const DEFAULT_QUESTIONS_GEN = 5;

export const MIN_SESSION_QUESTIONS = 1;
export const MAX_SESSION_QUESTIONS = 50;

// Gemini MCQ generation can take up to 60s
export const GENERATE_TIMEOUT_MS = 60_000;
