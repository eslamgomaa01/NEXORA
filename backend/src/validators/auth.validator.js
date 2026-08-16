const { z } = require('zod');

/**
 * Authentication Input Validation Schemas (Zod)
 */

const registerSchema = z.object({
  email: z
    .string({ required_error: 'Email address is required' })
    .trim()
    .toLowerCase()
    .pipe(
      z
        .string()
        .email('Please provide a valid email address')
        .max(255, 'Email cannot exceed 255 characters')
    ),
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters long')
    .max(100, 'Password cannot exceed 100 characters'),
  firstName: z
    .string({ required_error: 'First name is required' })
    .trim()
    .min(1, 'First name cannot be empty')
    .max(100, 'First name cannot exceed 100 characters'),
  lastName: z
    .string({ required_error: 'Last name is required' })
    .trim()
    .min(1, 'Last name cannot be empty')
    .max(100, 'Last name cannot exceed 100 characters'),
  phone: z
    .string()
    .max(50, 'Phone number cannot exceed 50 characters')
    .optional()
    .nullable()
});

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email address is required' })
    .trim()
    .toLowerCase()
    .pipe(z.string().email('Please provide a valid email address')),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password cannot be empty')
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().optional()
});

const verifyEmailSchema = z.object({
  token: z.string({ required_error: 'Verification token is required' }).min(10)
});

const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: 'Email address is required' })
    .trim()
    .toLowerCase()
    .pipe(z.string().email('Please provide a valid email address'))
});

const resetPasswordSchema = z.object({
  token: z.string({ required_error: 'Reset token is required' }).min(10),
  newPassword: z
    .string({ required_error: 'New password is required' })
    .min(8, 'New password must be at least 8 characters long')
    .max(100, 'New password cannot exceed 100 characters')
});

const changePasswordSchema = z.object({
  currentPassword: z
    .string({ required_error: 'Current password is required' })
    .min(1, 'Current password cannot be empty'),
  newPassword: z
    .string({ required_error: 'New password is required' })
    .min(8, 'New password must be at least 8 characters long')
    .max(100, 'New password cannot exceed 100 characters')
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema
};
