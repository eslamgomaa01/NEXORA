const { z } = require('zod');

const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters.').max(100),
  slug: z.string().trim().toLowerCase().min(2).max(100).regex(/^[a-z0-9-]+$/, 'Slug must only contain alphanumeric characters and hyphens.'),
  description: z.string().trim().max(1000).optional().default(''),
  image: z.object({
    url: z.string().trim().default(''),
    alt: z.string().trim().default('')
  }).optional().default({ url: '', alt: '' }),
  icon: z.string().trim().max(50).optional().default('grid'),
  parentId: z.string().nullable().optional().default(null),
  featured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  order: z.number().int().optional().default(0),
  seo: z.object({
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    keywords: z.array(z.string()).optional()
  }).optional()
});

const updateCategorySchema = createCategorySchema.partial();

module.exports = {
  createCategorySchema,
  updateCategorySchema
};
