import type { CartResponseItem } from './types';

const assertPaise = (value: number) => {
  if (!Number.isSafeInteger(value)) {
    throw new Error('Currency calculations require safe integers.');
  }
};

export const calcLineTotal = (price: number, qty: number) => {
  const total = price * qty;
  assertPaise(total);
  return total;
};

export const calcSubtotal = (items: CartResponseItem[]) =>
  items.reduce((acc, item) => safeAdd(acc, item.lineTotal), 0);

export const safeAdd = (a: number, b: number) => {
  assertPaise(a);
  assertPaise(b);
  const total = a + b;
  assertPaise(total);
  return total;
};
