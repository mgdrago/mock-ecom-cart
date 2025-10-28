import type { Product, CartItem } from '@prisma/client';

export type CartItemWithProduct = CartItem & {
  product: Product;
};

export type CartResponseItem = {
  product: Product;
  qty: number;
  lineTotal: number;
};

export type CheckoutCartItem = {
  productId: string;
  qty: number;
};

export type CheckoutReceiptItem = {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};
