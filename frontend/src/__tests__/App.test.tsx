import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import App from '@/App';
import type { CartResponse, CheckoutReceipt, Product } from '@/lib/api';

const mockProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Classic Sneakers',
    description: 'Comfortable lace-up sneakers designed for daily wear.',
    price: 149900,
    imageUrl: 'https://example.com/sneakers.png',
    stock: 5,
  },
];

let mockCart: CartResponse;

const mockReceipt: CheckoutReceipt = {
  orderId: 'RECEIPT-123456',
  total: 149900,
  items: [
    {
      productId: 'prod-1',
      name: 'Classic Sneakers',
      qty: 1,
      unitPrice: 149900,
      lineTotal: 149900,
    },
  ],
  customer: {
    name: 'Akash',
    email: 'a@example.com',
  },
  timestamp: new Date().toISOString(),
};

vi.mock('@/lib/api', () => ({
  api: {
    getProducts: vi.fn(async () => mockProducts),
    getCart: vi.fn(async () => JSON.parse(JSON.stringify(mockCart))),
    addToCart: vi.fn(async ({ productId, qty }: { productId: string; qty: number }) => {
      const product = mockProducts.find((item) => item.id === productId);
      if (!product) throw new Error('Product not found');
      mockCart = {
        items: [
          {
            product,
            qty,
            lineTotal: product.price * qty,
          },
        ],
        subtotal: product.price * qty,
      };
      return { message: 'added' };
    }),
    removeFromCart: vi.fn(async (productId: string) => {
      mockCart = {
        items: mockCart.items.filter((item) => item.product.id !== productId),
        subtotal: 0,
      };
    }),
    checkout: vi.fn(async () => {
      mockCart = { items: [], subtotal: 0 };
      return mockReceipt;
    }),
    getOrders: vi.fn(async () => []),
  },
}));

const renderApp = (initialEntries = ['/']) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  const view = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );

  return { queryClient, ...view };
};

describe('App routing and interactions', () => {
  beforeEach(() => {
    mockCart = { items: [], subtotal: 0 };
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders products and displays INR pricing', async () => {
    renderApp();

    expect(await screen.findByText('Classic Sneakers')).toBeInTheDocument();
    expect(screen.getByText('₹1,49,900.00')).toBeInTheDocument();
  });

  it('adds product to cart and updates header badge', async () => {
    renderApp();

    const addToCartButton = await screen.findByRole('button', { name: /add to cart/i });
    fireEvent.click(addToCartButton);

    await waitFor(() => expect(screen.getByLabelText(/cart with 1 item/i)).toBeInTheDocument());
  });

  it('validates checkout form and shows receipt on success', async () => {
    mockCart = {
      items: [
        {
          product: mockProducts[0],
          qty: 1,
          lineTotal: mockProducts[0].price,
        },
      ],
      subtotal: mockProducts[0].price,
    };

    renderApp(['/checkout']);

    expect(await screen.findByText(/order review/i)).toBeInTheDocument();

    const submitButton = screen.getByRole('button', { name: /generate receipt/i });
    expect(submitButton).toBeDisabled();

    fireEvent.input(screen.getByLabelText(/name/i), { target: { value: 'Akash' } });
    fireEvent.input(screen.getByLabelText(/email/i), { target: { value: 'invalid' } });

    expect(await screen.findByText(/enter a valid email/i)).toBeInTheDocument();

    fireEvent.input(screen.getByLabelText(/email/i), { target: { value: 'a@example.com' } });

    await waitFor(() => expect(submitButton).toBeEnabled());

    fireEvent.click(submitButton);

    expect(await screen.findByText(/receipt ready/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /view full receipt/i }));
    expect(await screen.findByText(/receipt/i)).toBeInTheDocument();
    expect(screen.getByText(mockReceipt.orderId)).toBeInTheDocument();
  });
});
