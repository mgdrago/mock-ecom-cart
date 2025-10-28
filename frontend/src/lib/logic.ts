import { type Product, type CartResponse } from './api';

export const calcCartSubtotal = (
  items: { product: Product; qty: number; lineTotal: number }[],
): number =>
  items.reduce((acc, item) => {
    const total = acc + item.lineTotal;
    if (!Number.isFinite(total)) {
      throw new Error('Subtotal overflow');
    }
    return total;
  }, 0);

export const mergeCartItems = (
  previous: CartResponse | null,
  product: Product,
  qty: number,
): CartResponse => {
  const safeQty = Math.min(Math.max(qty, 1), product.stock);
  const existingItems = previous?.items ?? [];
  const otherItems = existingItems.filter((item) => item.product.id !== product.id);

  const nextItems = [
    ...otherItems,
    {
      product,
      qty: safeQty,
      lineTotal: product.price * safeQty,
    },
  ];

  return {
    items: nextItems,
    subtotal: calcCartSubtotal(nextItems),
  };
};
