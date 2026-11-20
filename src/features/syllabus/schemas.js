import { z } from 'zod';

// ── Topic ───────────────────────────────────────────────────────────────────────

export const topicFormSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, 'Title is required')
        .max(250, 'Title must be at most 250 characters'),

    description: z
        .string()
        .trim()
        .max(2000, 'Description must be at most 2000 characters')
        .optional()
        .or(z.literal('')),

    /**
     * Parent topic id. '' means top-level (we convert to null before sending).
     * A UUID string means the user picked a parent.
     */
    parent_topic_id: z.string().optional().default(''),

    reviewed: z.boolean().default(false),
});

export const topicUpdateSchema = topicFormSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    { message: 'Provide at least one field to update' }
);

// ── Prerequisite ─────────────────────────────────────────────────────────────────

export const prerequisiteFormSchema = z
    .object({
        topic_id: z.string().uuid('Invalid topic'),
        prerequisite_topic_id: z.string().uuid('Invalid prerequisite topic'),
    })
    .refine((data) => data.topic_id !== data.prerequisite_topic_id, {
        message: 'A topic cannot be its own prerequisite',
        path: ['prerequisite_topic_id'],
    });
