import { z } from 'zod';

export const checkoutItemSchema = z.object({
  productId: z.string().cuid(),
  qty: z.number().int().min(1),
});

export const checkoutSchema = z.object({
  cartItems: z.array(checkoutItemSchema).min(1),
  customer: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email(),
  }),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
