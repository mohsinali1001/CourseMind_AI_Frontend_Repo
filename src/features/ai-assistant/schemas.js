import { z } from 'zod';
import { MIN_QUESTION_LENGTH, MAX_QUESTION_LENGTH, CHAT_DEPTHS } from './constants.js';

export const chatQuestionSchema = z.object({
    question: z
        .string()
        .trim()
        .min(MIN_QUESTION_LENGTH, `Question must be at least ${MIN_QUESTION_LENGTH} characters.`)
        .max(MAX_QUESTION_LENGTH, `Question cannot exceed ${MAX_QUESTION_LENGTH} characters.`),
});

export const chatPayloadSchema = z.object({
    question: z
        .string()
        .trim()
        .min(MIN_QUESTION_LENGTH, `Question must be at least ${MIN_QUESTION_LENGTH} characters.`)
        .max(MAX_QUESTION_LENGTH, `Question cannot exceed ${MAX_QUESTION_LENGTH} characters.`),
    session_id: z.string().uuid().nullable().optional(),
    depth: z
        .enum([
            CHAT_DEPTHS.SHORT,
            CHAT_DEPTHS.DETAILED,
            CHAT_DEPTHS.STEP_BY_STEP,
        ])
        .default(CHAT_DEPTHS.DETAILED),
    simplify: z.boolean().default(false),
    include_examples: z.boolean().default(false),
});
