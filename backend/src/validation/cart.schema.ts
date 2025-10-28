import { z } from 'zod';

export const cartItemSchema = z.object({
  productId: z.string().cuid(),
  qty: z.number().int().min(1),
});

export type CartItemInput = z.infer<typeof cartItemSchema>;
