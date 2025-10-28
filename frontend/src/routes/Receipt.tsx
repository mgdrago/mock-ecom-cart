import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import type { CheckoutReceipt } from '@/lib/api';
import { EmptyState } from '@/components/EmptyState';
import { Currency } from '@/components/Currency';
import { Button } from '@/components/ui/button';
import { queryClient } from '@/lib/queryClient';

export const Receipt = () => {
  const { state } = useLocation() as { state?: CheckoutReceipt };
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  const receipt = useMemo<CheckoutReceipt | null>(() => {
    if (state) return state;
    const cached = sessionStorage.getItem('mock-ecom-last-receipt');
    if (!cached) return null;
    try {
      const parsed = JSON.parse(cached) as CheckoutReceipt;
      if (parsed.orderId === orderId) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }, [state, orderId]);

  useEffect(() => {
    if (!receipt) return;
    queryClient.setQueryData(['cart'], { items: [], subtotal: 0 });
  }, [receipt]);

  if (!receipt) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-12">
        <EmptyState
          title="Receipt unavailable"
          description="We could not find a recent order for this session."
          actionLabel="Start shopping"
          onAction={() => navigate('/')}
        />
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-3xl rounded-[2.5rem] bg-white/70 px-4 py-10 shadow-2xl shadow-blue-100/40 backdrop-blur-xl ring-1 ring-white/60 md:px-6">
      <div className="rounded-3xl border border-white/60 bg-white/75 p-8 shadow-2xl backdrop-blur-lg">
        <header className="mb-6 space-y-2 text-center">
          <h1 className="text-2xl font-semibold text-slate-900">Receipt</h1>
          <p className="text-sm text-slate-500">
            Order <span className="font-medium text-slate-800">{receipt.orderId}</span> -{' '}
            {new Date(receipt.timestamp).toLocaleString()}
          </p>
        </header>

        <div className="space-y-4">
          {receipt.items.map((item) => (
            <div
              key={`${item.productId}-${item.name}`}
              className="flex items-start justify-between rounded-2xl bg-slate-50 p-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  Qty {item.qty} - <Currency amount={item.unitPrice} />
                </p>
              </div>
              <Currency amount={item.lineTotal} className="text-sm font-semibold text-slate-900" />
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
          <span className="text-sm font-medium text-slate-700">Total</span>
          <Currency amount={receipt.total} className="text-lg font-semibold text-slate-900" />
        </div>

        <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-800">Customer</p>
          <p>{receipt.customer.name}</p>
          <p>{receipt.customer.email}</p>
        </div>

        <Button
          type="button"
          className="mt-8 w-full"
          size="lg"
          onClick={() => navigate('/', { replace: true })}
        >
          Start New Order
        </Button>
      </div>
    </section>
  );
};
