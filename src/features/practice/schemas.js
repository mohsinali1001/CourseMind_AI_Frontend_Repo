import { z } from 'zod';
import {
    MIN_QUESTIONS_GEN,
    MAX_QUESTIONS_GEN,
    DEFAULT_QUESTIONS_GEN,
    DIFFICULTY,
    QUESTION_TYPES,
    MIN_SESSION_QUESTIONS,
    MAX_SESSION_QUESTIONS,
    MAX_WRITTEN_ANSWER_LENGTH,
    BRANCH_MIN_PER_TOPIC,
    BRANCH_MAX_PER_TOPIC,
    BRANCH_DEFAULT_PER_TOPIC,
    BRANCH_MIN_TOTAL,
    BRANCH_MAX_TOTAL,
    BRANCH_DEFAULT_TOTAL,
} from './constants.js';

const uuid = z.string().uuid();

export const generateQuestionsFormSchema = z.object({
    topic_id: uuid.min(1, 'Please select a syllabus topic.'),
    document_id: uuid.min(1, 'Please select a source document.'),
    question_type: z
        .enum([
            QUESTION_TYPES.MCQ,
            QUESTION_TYPES.TRUE_FALSE,
            QUESTION_TYPES.SHORT_ANSWER,
            QUESTION_TYPES.LONG_ANSWER,
        ])
        .default(QUESTION_TYPES.MCQ),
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

export const submitFormatAttemptSchema = z
    .object({
        question_id: uuid,
        selected_option_id: uuid.optional(),
        response_text: z.string().max(MAX_WRITTEN_ANSWER_LENGTH).nullable().optional(),
        response_time_seconds: z.number().int().nonnegative().nullable().optional(),
    })
    .refine(
        (data) => {
            const hasOption = Boolean(data.selected_option_id);
            const hasText = Boolean(data.response_text?.trim());
            return hasOption !== hasText;
        },
        {
            message: 'Provide either selected_option_id or response_text, not both',
        }
    );

export const writtenAnswerSchema = z.object({
    response_text: z
        .string()
        .trim()
        .min(1, 'Write an answer before submitting.')
        .max(MAX_WRITTEN_ANSWER_LENGTH, `Response cannot exceed ${MAX_WRITTEN_ANSWER_LENGTH} characters.`),
});

export const startPastPaperSessionSchema = z
    .object({
        topic_id: uuid.nullable().optional(),
        question_ids: z
            .array(uuid)
            .min(MIN_SESSION_QUESTIONS, `Select at least ${MIN_SESSION_QUESTIONS} past-paper question.`)
            .max(MAX_SESSION_QUESTIONS, `A session cannot exceed ${MAX_SESSION_QUESTIONS} questions.`),
    })
    .refine((data) => new Set(data.question_ids).size === data.question_ids.length, {
        message: 'Duplicate past-paper questions are not allowed.',
        path: ['question_ids'],
    });

export const submitPastPaperAttemptSchema = z.object({
    question_id: uuid,
    response_text: z
        .string()
        .trim()
        .min(1, 'Write an answer before submitting.')
        .max(MAX_WRITTEN_ANSWER_LENGTH, `Response cannot exceed ${MAX_WRITTEN_ANSWER_LENGTH} characters.`),
    response_time_seconds: z.number().int().nonnegative().nullable().optional(),
});

export const branchPracticeFormSchema = z.object({
    topic_id: uuid.min(1, 'Please select a syllabus topic.'),
    max_questions_per_topic: z.coerce
        .number()
        .int('Must be a whole number')
        .min(BRANCH_MIN_PER_TOPIC, `Minimum ${BRANCH_MIN_PER_TOPIC} question per topic`)
        .max(BRANCH_MAX_PER_TOPIC, `Maximum ${BRANCH_MAX_PER_TOPIC} questions per topic`)
        .default(BRANCH_DEFAULT_PER_TOPIC),
    max_total_questions: z.coerce
        .number()
        .int('Must be a whole number')
        .min(BRANCH_MIN_TOTAL, `Minimum ${BRANCH_MIN_TOTAL} total question`)
        .max(BRANCH_MAX_TOTAL, `Maximum ${BRANCH_MAX_TOTAL} total questions`)
        .default(BRANCH_DEFAULT_TOTAL),
});
