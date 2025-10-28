import { Clock, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useOrdersQuery } from '@/lib/hooks';
import { EmptyState } from '@/components/EmptyState';
import { Currency } from '@/components/Currency';
import { Button } from '@/components/ui/button';
import type { OrderSummary } from '@/lib/api';

export const Orders = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useOrdersQuery();

  const handleViewReceipt = (order: OrderSummary) => {
    const receipt = {
      orderId: order.orderCode,
      total: order.total,
      items: order.items.map((item) => ({
        productId: item.productId,
        name: item.name,
        qty: item.qty,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      })),
      customer: order.customer,
      timestamp: order.createdAt,
    };

    sessionStorage.setItem('mock-ecom-last-receipt', JSON.stringify(receipt));
    navigate(`/receipt/${order.orderCode}`, { state: receipt });
  };

  if (isLoading) {
    return (
      <section className="mx-auto w-full max-w-5xl rounded-[2.5rem] bg-white/70 px-4 py-12 shadow-2xl shadow-blue-100/40 backdrop-blur-xl ring-1 ring-white/60 md:px-6">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-3xl border border-white/50 bg-white/70 p-6 shadow-xl backdrop-blur-lg"
            >
              <div className="h-5 w-48 rounded-full bg-slate-200" />
              <div className="mt-4 h-4 w-full rounded-full bg-slate-200" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mx-auto w-full max-w-4xl rounded-[2.5rem] bg-white/70 px-4 py-12 shadow-2xl shadow-blue-100/40 backdrop-blur-xl ring-1 ring-white/60">
        <EmptyState
          title="Orders unavailable"
          description="We could not load your recent orders."
          actionLabel="Retry"
          onAction={() => refetch()}
        />
      </section>
    );
  }

  if (!data || data.length === 0) {
    return (
      <section className="mx-auto w-full max-w-4xl rounded-[2.5rem] bg-white/70 px-4 py-12 shadow-2xl shadow-blue-100/40 backdrop-blur-xl ring-1 ring-white/60">
        <EmptyState
          title="No orders yet"
          description="Complete a mock checkout to see your order summary here."
          actionLabel="Browse products"
          onAction={() => navigate('/')}
          icon={<Package className="h-10 w-10" aria-hidden />}
        />
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-5xl rounded-[2.5rem] bg-white/70 px-4 py-10 shadow-2xl shadow-blue-100/40 backdrop-blur-xl ring-1 ring-white/60 md:px-6">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">Your Orders</h1>
        <p className="text-sm text-slate-500">
          Every successful mock checkout is stored for quick reference.
        </p>
      </header>

      <div className="space-y-6">
        {data.map((order) => (
          <article
            key={order.id}
            className="rounded-3xl border border-white/60 bg-white/75 p-6 shadow-xl backdrop-blur-lg transition hover:-translate-y-1 hover:shadow-lift"
          >
            <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Package className="h-5 w-5" aria-hidden />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{order.orderCode}</p>
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" aria-hidden />
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <Currency amount={order.total} className="text-lg font-semibold text-slate-900" />
            </div>

            <ul className="mt-4 space-y-3">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      Qty {item.qty} | Unit price <Currency amount={item.unitPrice} />
                    </p>
                  </div>
                  <Currency amount={item.lineTotal} className="text-sm font-semibold text-slate-900" />
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <Button variant="outline" onClick={() => handleViewReceipt(order)}>
                View receipt
              </Button>
              <Button onClick={() => navigate('/')}>Shop again</Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

