import { z } from 'zod';

/**
 * Validation Schemas for Stage 8 Study Plan
 */

export const completePlanItemSchema = z.object({
    item_id: z.string().uuid('Invalid study plan item ID'),
});
