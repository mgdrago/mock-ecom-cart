import { z } from 'zod';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000';

const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  imageUrl: z.string().url(),
  stock: z.number(),
});

const cartItemSchema = z.object({
  product: productSchema,
  qty: z.number(),
  lineTotal: z.number(),
});

const cartResponseSchema = z.object({
  items: z.array(cartItemSchema),
  subtotal: z.number(),
});

const checkoutReceiptSchema = z.object({
  orderId: z.string(),
  total: z.number(),
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      qty: z.number(),
      unitPrice: z.number(),
      lineTotal: z.number(),
    }),
  ),
  customer: z.object({
    name: z.string(),
    email: z.string(),
  }),
  timestamp: z.string(),
});

const orderSchema = z.object({
  id: z.string(),
  orderCode: z.string(),
  total: z.number(),
  createdAt: z.string(),
  customer: z.object({
    name: z.string(),
    email: z.string(),
  }),
  items: z.array(
    z.object({
      id: z.string(),
      productId: z.string(),
      name: z.string(),
      qty: z.number(),
      unitPrice: z.number(),
      lineTotal: z.number(),
    }),
  ),
});

export type Product = z.infer<typeof productSchema>;
export type CartItem = z.infer<typeof cartItemSchema>;
export type CartResponse = z.infer<typeof cartResponseSchema>;
export type CheckoutReceipt = z.infer<typeof checkoutReceiptSchema>;
export type OrderSummary = z.infer<typeof orderSchema>;

const mockUserKey = 'mock-ecom-user-id';

const ensureUserCookie = () => {
  if (typeof document === 'undefined') return;
  const existingCookie = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('x-user-id='));
  if (existingCookie) return;

  let userId = window.localStorage.getItem(mockUserKey);
  if (!userId) {
    userId = crypto.randomUUID();
    window.localStorage.setItem(mockUserKey, userId);
  }
  document.cookie = `x-user-id=${userId}; path=/; max-age=${60 * 60 * 24 * 365}`;
};

type FetchOptions = RequestInit & { signal?: AbortSignal };

const fetcher = async <T>(path: string, options?: FetchOptions, schema?: z.ZodSchema<T>) => {
  ensureUserCookie();
  const response = await fetch(`${baseUrl}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMessage = typeof data?.error === 'string' ? data.error : 'Request failed';
    throw new Error(errorMessage);
  }

  return schema ? schema.parse(data) : (data as T);
};

export const api = {
  getProducts: (signal?: AbortSignal) =>
    fetcher<Product[]>('/api/products', { method: 'GET', signal }, z.array(productSchema)),
  getCart: (signal?: AbortSignal) =>
    fetcher<CartResponse>('/api/cart', { method: 'GET', signal }, cartResponseSchema),
  addToCart: (payload: { productId: string; qty: number }) =>
    fetcher<{ message: string; item: unknown }>('/api/cart', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  removeFromCart: (productId: string) =>
    fetcher<void>(`/api/cart/${productId}`, {
      method: 'DELETE',
    }),
  checkout: (payload: { cartItems: { productId: string; qty: number }[]; customer: { name: string; email: string } }) =>
    fetcher<CheckoutReceipt>(
      '/api/checkout',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      checkoutReceiptSchema,
    ),
  getOrders: (signal?: AbortSignal) =>
    fetcher<OrderSummary[]>('/api/orders', { method: 'GET', signal }, z.array(orderSchema)),
};
