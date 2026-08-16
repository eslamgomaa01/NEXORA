const { z } = require('zod');

/**
 * User Profile & Address Input Validation Schemas (Zod)
 */

const updateProfileSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name cannot be empty')
    .max(100, 'First name cannot exceed 100 characters')
    .trim()
    .optional(),
  lastName: z
    .string()
    .min(1, 'Last name cannot be empty')
    .max(100, 'Last name cannot exceed 100 characters')
    .trim()
    .optional(),
  phone: z
    .string()
    .max(50, 'Phone cannot exceed 50 characters')
    .optional()
    .nullable(),
  avatarUrl: z
    .string()
    .url('Avatar must be a valid URL')
    .max(500, 'Avatar URL cannot exceed 500 characters')
    .optional()
    .nullable()
});

const createAddressSchema = z.object({
  label: z
    .string()
    .max(50, 'Label cannot exceed 50 characters')
    .default('Home'),
  firstName: z
    .string({ required_error: 'First name is required' })
    .min(1, 'First name cannot be empty')
    .max(100, 'First name cannot exceed 100 characters')
    .trim(),
  lastName: z
    .string({ required_error: 'Last name is required' })
    .min(1, 'Last name cannot be empty')
    .max(100, 'Last name cannot exceed 100 characters')
    .trim(),
  phone: z
    .string()
    .max(50, 'Phone cannot exceed 50 characters')
    .optional()
    .nullable(),
  addressLine1: z
    .string({ required_error: 'Street address line 1 is required' })
    .min(3, 'Address line 1 must be at least 3 characters')
    .max(255, 'Address line 1 cannot exceed 255 characters')
    .trim(),
  addressLine2: z
    .string()
    .max(255, 'Address line 2 cannot exceed 255 characters')
    .optional()
    .nullable(),
  city: z
    .string({ required_error: 'City is required' })
    .min(1, 'City cannot be empty')
    .max(100, 'City cannot exceed 100 characters')
    .trim(),
  state: z
    .string({ required_error: 'State / Province is required' })
    .min(1, 'State cannot be empty')
    .max(100, 'State cannot exceed 100 characters')
    .trim(),
  postalCode: z
    .string({ required_error: 'Postal code is required' })
    .min(2, 'Postal code must be at least 2 characters')
    .max(20, 'Postal code cannot exceed 20 characters')
    .trim(),
  country: z
    .string()
    .max(100, 'Country cannot exceed 100 characters')
    .default('United States'),
  isDefault: z
    .boolean()
    .default(false)
});

const updateAddressSchema = createAddressSchema.partial();

module.exports = {
  updateProfileSchema,
  createAddressSchema,
  updateAddressSchema
};
