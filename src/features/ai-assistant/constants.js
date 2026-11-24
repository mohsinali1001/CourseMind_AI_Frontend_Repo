/**
 * Chat Constants for Stage 6 & Stage F7 AI Assistant
 */

export const MIN_QUESTION_LENGTH = 3;
export const MAX_QUESTION_LENGTH = 4000;

// Gemini RAG calls (query embedding + retrieval + answer synthesis) can take longer than standard 20s
export const CHAT_TIMEOUT_MS = 60_000;

export const CHAT_DEPTHS = Object.freeze({
    SHORT: 'short',
    DETAILED: 'detailed',
    STEP_BY_STEP: 'step_by_step',
});

export const CHAT_DEPTH_OPTIONS = Object.freeze([
    {
        value: CHAT_DEPTHS.SHORT,
        label: 'Short',
        description: 'Direct and concise answer (2–4 sentences)',
    },
    {
        value: CHAT_DEPTHS.DETAILED,
        label: 'Detailed',
        description: 'Comprehensive, structured explanation with key concepts',
    },
    {
        value: CHAT_DEPTHS.STEP_BY_STEP,
        label: 'Step by step',
        description: 'Organized explanation in numbered logical steps',
    },
]);

export const EVIDENCE_STRENGTH = Object.freeze({
    STRONG: 'strong',
    PARTIAL: 'partial',
    INSUFFICIENT: 'insufficient',
});

export const DEFAULT_CHAT_PREFERENCES = Object.freeze({
    depth: CHAT_DEPTHS.DETAILED,
    simplify: false,
    include_examples: false,
});

export const AI_EXAMPLE_LABEL =
    'Example added by CourseMind AI (not from your course material)';

export const SUGGESTED_PROMPTS = [
    'Explain the core concepts and definitions from the uploaded lectures.',
    'What are the most frequent exam topics covered in our syllabus?',
    'Summarize the key differences and trade-offs discussed in the documents.',
    'Help me understand the most challenging formulas or theorems.',
];
