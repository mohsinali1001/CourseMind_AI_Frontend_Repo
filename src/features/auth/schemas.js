import { z } from 'zod';

export const emailSchema = z
    .string()
    .trim()
    .min(1, 'Email is required')
    .toLowerCase()
    .email('Enter a valid university or personal email address')
    .max(254, 'Email is too long');

export const passwordSchema = z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number');

export const loginSchema = z.object({
    email: emailSchema,
    password: z
        .string()
        .min(1, 'Password is required')
        .max(72, 'Password is too long'),
    rememberMe: z.boolean().optional(),
});

export const registerSchema = z
    .object({
        full_name: z
            .string()
            .trim()
            .min(2, 'Full name must be at least 2 characters')
            .max(150, 'Full name must be at most 150 characters'),
        email: emailSchema,
        password: passwordSchema,
        confirm_password: z.string().min(1, 'Please confirm your password'),
    })
    .refine((data) => data.password === data.confirm_password, {
        message: 'Passwords do not match',
        path: ['confirm_password'],
    });

export const forgotPasswordSchema = z.object({
    email: emailSchema,
});

export const resetPasswordSchema = z
    .object({
        password: passwordSchema,
        confirm_password: z.string().min(1, 'Please confirm your password'),
    })
    .refine((data) => data.password === data.confirm_password, {
        message: 'Passwords do not match',
        path: ['confirm_password'],
    });

export const updateProfileSchema = z.object({
    full_name: z
        .string()
        .trim()
        .min(2, 'Full name must be at least 2 characters')
        .max(150, 'Full name must be at most 150 characters'),
    avatar_url: z
        .string()
        .trim()
        .url('Avatar must be a valid URL')
        .max(2048, 'Avatar URL must be at most 2048 characters')
        .nullable()
        .optional()
        .or(z.literal('')),
    program: z
        .string()
        .trim()
        .min(2, 'Program must be at least 2 characters')
        .max(150, 'Program must be at most 150 characters')
        .nullable()
        .optional()
        .or(z.literal('')),
    semester: z
        .string()
        .trim()
        .min(1, 'Semester must be at least 1 character')
        .max(50, 'Semester must be at most 50 characters')
        .nullable()
        .optional()
        .or(z.literal('')),
    preferred_language: z
        .string()
        .trim()
        .min(2, 'Language must be at least 2 characters')
        .max(30, 'Language must be at most 30 characters'),
});

/**
 * Calculates password strength score (0 to 4) and checks requirements.
 */
export function evaluatePassword(password = '') {
    const requirements = [
        { id: 'length', label: 'At least 8 characters', met: password.length >= 8 },
        { id: 'letter', label: 'At least one letter (a-z, A-Z)', met: /[A-Za-z]/.test(password) },
        { id: 'number', label: 'At least one number (0-9)', met: /[0-9]/.test(password) },
        {
            id: 'bonus',
            label: 'At least one uppercase or symbol',
            met: /[A-Z]/.test(password) || /[^A-Za-z0-9]/.test(password),
        },
    ];

    const metCount = requirements.filter((r) => r.met).length;

    let strength = 'empty';
    let label = '';
    let color = 'secondary';
    let percent = 0;

    if (password.length > 0) {
        if (metCount <= 1) {
            strength = 'weak';
            label = 'Weak';
            color = 'danger';
            percent = 25;
        } else if (metCount === 2) {
            strength = 'fair';
            label = 'Fair';
            color = 'warning';
            percent = 50;
        } else if (metCount === 3) {
            strength = 'good';
            label = 'Good';
            color = 'primary';
            percent = 75;
        } else {
            strength = 'strong';
            label = 'Strong';
            color = 'success';
            percent = 100;
        }
    }

    return {
        requirements,
        metCount,
        strength,
        label,
        color,
        percent,
        isValid: requirements.slice(0, 3).every((r) => r.met),
    };
}
