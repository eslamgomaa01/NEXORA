const { z } = require('zod');

const createBrandSchema = z.object({
  name: z.string().trim().min(2, 'Brand name must be at least 2 characters.').max(100),
  slug: z.string().trim().toLowerCase().min(2).max(100).regex(/^[a-z0-9-]+$/, 'Slug must only contain alphanumeric characters and hyphens.'),
  description: z.string().trim().max(1000).optional().default(''),
  logo: z.object({
    url: z.string().trim().default(''),
    alt: z.string().trim().default('')
  }).optional().default({ url: '', alt: '' }),
  website: z.string().trim().max(255).optional().default(''),
  featured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  seo: z.object({
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional()
  }).optional()
});

const updateBrandSchema = createBrandSchema.partial();

module.exports = {
  createBrandSchema,
  updateBrandSchema
};
