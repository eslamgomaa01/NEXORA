const { z } = require('zod');

const createOrderSchema = z.object({
  shippingAddress: z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    street: z.string().min(1, 'Street address is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().optional(),
    zip: z.string().optional(),
    country: z.string().optional()
  }).optional(),
  shippingAddressId: z.string().uuid().optional(),
  items: z
    .array(
      z.object({
        sku: z.string().min(1, 'SKU required'),
        variantSku: z.string().optional(),
        quantity: z.number().int().min(1, 'Quantity must be at least 1'),
        productMongoId: z.string().optional(),
        productTitle: z.string().optional(),
        title: z.string().optional(),
        variantName: z.string().optional(),
        productImage: z.string().optional(),
        image: z.string().optional(),
        productSlug: z.string().optional(),
        slug: z.string().optional()
      })
    )
    .min(1, 'Order must contain at least one item'),
  deliveryMethod: z.string().optional().default('STANDARD'),
  paymentMethod: z.string().optional().default('CARD'),
  notes: z.string().optional()
});

module.exports = {
  createOrderSchema
};
