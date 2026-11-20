import { z } from 'zod';
import { MIN_QUESTION_LENGTH, MAX_QUESTION_LENGTH } from './constants';

export const chatQuestionSchema = z.object({
    question: z
        .string()
        .trim()
        .min(MIN_QUESTION_LENGTH, `Question must be at least ${MIN_QUESTION_LENGTH} characters.`)
        .max(MAX_QUESTION_LENGTH, `Question cannot exceed ${MAX_QUESTION_LENGTH} characters.`),
});
