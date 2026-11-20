import { z } from 'zod';
import {
    MIN_QUESTIONS_GEN,
    MAX_QUESTIONS_GEN,
    DEFAULT_QUESTIONS_GEN,
    DIFFICULTY,
    MIN_SESSION_QUESTIONS,
    MAX_SESSION_QUESTIONS,
} from './constants';

const uuid = z.string().uuid();

export const generateQuestionsFormSchema = z.object({
    topic_id: uuid.min(1, 'Please select a syllabus topic.'),
    document_id: uuid.min(1, 'Please select a source document.'),
    number_of_questions: z.coerce
        .number()
        .int('Must be a whole number')
        .min(MIN_QUESTIONS_GEN, `Minimum ${MIN_QUESTIONS_GEN} question`)
        .max(MAX_QUESTIONS_GEN, `Maximum ${MAX_QUESTIONS_GEN} questions`)
        .default(DEFAULT_QUESTIONS_GEN),
    difficulty: z
        .enum([DIFFICULTY.EASY, DIFFICULTY.MEDIUM, DIFFICULTY.HARD])
        .default(DIFFICULTY.MEDIUM),
});

export const startPracticeSessionSchema = z
    .object({
        topic_id: uuid.nullable().optional(),
        question_ids: z
            .array(uuid)
            .min(MIN_SESSION_QUESTIONS, `Select at least ${MIN_SESSION_QUESTIONS} question.`)
            .max(MAX_SESSION_QUESTIONS, `A session cannot exceed ${MAX_SESSION_QUESTIONS} questions.`),
    })
    .refine((data) => new Set(data.question_ids).size === data.question_ids.length, {
        message: 'Duplicate question IDs are not allowed in a session.',
        path: ['question_ids'],
    });

export const submitAttemptSchema = z.object({
    question_id: uuid,
    selected_option_id: uuid,
    response_time_seconds: z.number().int().nonnegative().nullable().optional(),
});
