import { z } from 'zod';

const resolveBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_BASE_URL?.trim();
  if (envUrl) {
    if (typeof window !== 'undefined') {
      try {
        const parsed = new URL(envUrl, window.location.origin);
        const isLocalhost =
          parsed.hostname === 'localhost' ||
          parsed.hostname === '127.0.0.1' ||
          parsed.hostname === '::1';

        if (isLocalhost && window.location.hostname && window.location.hostname !== 'localhost') {
          parsed.hostname = window.location.hostname;
        }

        return parsed.origin.replace(/\/$/, '');
      } catch {
        // fall through to returning trimmed env value
      }
    }

    return envUrl.replace(/\/$/, '');
  }

  if (import.meta.env.DEV) {
    return '';
  }

  if (typeof window !== 'undefined') {
    return window.location.origin;
  }

  return '';
};

const baseUrl = resolveBaseUrl();

const buildUrl = (path: string) => (baseUrl ? `${baseUrl}${path}` : path);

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

const generateUserId = () => {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }

    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const array = new Uint32Array(4);
      crypto.getRandomValues(array);
      return Array.from(array, (segment) => segment.toString(16).padStart(8, '0')).join('');
    }
  } catch {
    // fall through to time-based fallback
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const ensureUserCookie = () => {
  if (typeof document === 'undefined') return;

  try {
    const existingCookie = document.cookie
      .split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith('x-user-id='));

    if (existingCookie) return;

    let userId: string | null = null;

    try {
      userId = window.localStorage?.getItem(mockUserKey) ?? null;
    } catch {
      userId = null;
    }

    if (!userId) {
      userId = generateUserId();

      try {
        window.localStorage?.setItem(mockUserKey, userId);
      } catch {
        // ignore storage write failures
      }
    }

    document.cookie = `x-user-id=${userId}; path=/; max-age=${60 * 60 * 24 * 365}`;
  } catch {
    // If everything fails we still allow anonymous requests without the cookie
  }
};

type FetchOptions = RequestInit & { signal?: AbortSignal };

const fetcher = async <T>(path: string, options?: FetchOptions, schema?: z.ZodSchema<T>) => {
  ensureUserCookie();
  const response = await fetch(buildUrl(path), {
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
