/**
 * Chat Constants for Stage 6 AI Assistant
 */

export const MIN_QUESTION_LENGTH = 3;
export const MAX_QUESTION_LENGTH = 4000;

// Gemini RAG calls (query embedding + retrieval + answer synthesis) can take longer than standard 20s
export const CHAT_TIMEOUT_MS = 60_000;

export const SUGGESTED_PROMPTS = [
    'Explain the core concepts and definitions from the uploaded lectures.',
    'What are the most frequent exam topics covered in our syllabus?',
    'Summarize the key differences and trade-offs discussed in the documents.',
    'Help me understand the most challenging formulas or theorems.',
];
