import { z } from 'zod';

/**
 * Quiz Duel Zod Schemas (Stage 9)
 * Mirrored from Backend/src/modules/ai/agents.validation.js
 */

export const startQuizDuelSchema = z.object({
    topic_id: z.string().uuid({ message: 'Please select a valid syllabus topic.' }),
});

export const submitQuizDuelAnswerSchema = z.object({
    game_id: z.string().uuid(),
    question_id: z.string().uuid(),
    selected_option_id: z.string().uuid({ message: 'Please select an answer option.' }),
    position: z
        .number()
        .int()
        .min(0, { message: 'Position must be between 0 and 8.' })
        .max(8, { message: 'Position must be between 0 and 8.' }),
});
