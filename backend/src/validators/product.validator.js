const { z } = require('zod');

const variantInputSchema = z.object({
  sku: z.string().trim().min(2, 'Variant SKU is required.').max(100),
  name: z.string().trim().min(1, 'Variant name is required.').max(150),
  price: z.number().min(0, 'Variant price must be non-negative.'),
  compareAtPrice: z.number().min(0).optional().nullable(),
  stock: z.number().int().min(0, 'Variant stock must be 0 or greater.').default(0),
  attributes: z.record(z.string()).optional().default({}),
  images: z.array(
    z.object({
      url: z.string().trim().min(1, 'Image URL cannot be empty.'),
      alt: z.string().trim().optional().default('')
    })
  ).optional().default([])
});

const createProductSchema = z.object({
  title: z.string().trim().min(2, 'Product title must be at least 2 characters.').max(200),
  slug: z.string().trim().toLowerCase().min(2).max(200).regex(/^[a-z0-9-]+$/, 'Slug must only contain lowercase alphanumeric characters and hyphens.'),
  shortDescription: z.string().trim().max(500).optional().default(''),
  description: z.string().trim().min(10, 'Full description must be at least 10 characters.'),
  category: z.object({
    id: z.string().optional(),
    name: z.string().trim().min(1, 'Category name is required.'),
    slug: z.string().trim().toLowerCase().min(1, 'Category slug is required.')
  }),
  brand: z.object({
    id: z.string().optional(),
    name: z.string().trim().min(1, 'Brand name is required.'),
    slug: z.string().trim().toLowerCase().min(1, 'Brand slug is required.')
  }),
  basePrice: z.number().min(0, 'Base price must be a non-negative number.'),
  compareAtPrice: z.number().min(0).optional().nullable(),
  baseStock: z.number().int().min(0).optional().default(0),
  baseSku: z.string().trim().min(2).max(100).optional(),
  images: z.array(
    z.object({
      url: z.string().trim().min(1, 'Image URL cannot be empty.'),
      alt: z.string().trim().optional().default(''),
      isPrimary: z.boolean().optional().default(false),
      order: z.number().int().optional().default(0)
    })
  ).min(1, 'At least one product image is required.'),
  variants: z.array(variantInputSchema).optional().default([]),
  specifications: z.array(
    z.object({
      group: z.string().trim().optional().default('General'),
      key: z.string().trim().min(1, 'Specification key is required.'),
      value: z.string().trim().min(1, 'Specification value is required.')
    })
  ).optional().default([]),
  highlights: z.array(z.string().trim()).optional().default([]),
  badge: z.enum(['none', 'new', 'featured', 'sale', 'bestseller', 'limited']).optional().default('none'),
  tags: z.array(z.string().trim()).optional().default([]),
  status: z.enum(['draft', 'active', 'archived']).optional().default('active'),
  featured: z.boolean().optional().default(false),
  seo: z.object({
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    keywords: z.array(z.string()).optional()
  }).optional()
});

const updateProductSchema = createProductSchema.partial();

const updatePriceStockSchema = z.object({
  price: z.number().min(0).optional(),
  compareAtPrice: z.number().min(0).optional().nullable(),
  stock: z.number().int().min(0).optional(),
  isActive: z.boolean().optional()
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  updatePriceStockSchema
};
