import { Link, useNavigate } from 'react-router-dom';
import { CartList } from '@/components/CartList';
import { EmptyState } from '@/components/EmptyState';
import { CartSkeleton } from '@/components/Skeletons';
import { Button } from '@/components/ui/button';
import { Currency } from '@/components/Currency';
import { useCartQuery } from '@/lib/hooks';

export const Cart = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch, isFetching } = useCartQuery();

  const subtotal = data?.subtotal ?? 0;
  const hasItems = (data?.items.length ?? 0) > 0;

  return (
    <section className="mx-auto w-full max-w-6xl rounded-[2.5rem] bg-white/70 px-4 py-8 shadow-2xl shadow-blue-100/40 backdrop-blur-xl ring-1 ring-white/60 md:px-6 md:py-12">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Your Cart</h1>
        <p className="text-sm text-slate-500">Review items before completing your mock checkout.</p>
      </header>

      {isLoading || isFetching ? <CartSkeleton /> : null}

      {isError ? (
        <EmptyState
          title="Cart unavailable"
          description="We were unable to load your cart at this time."
          actionLabel="Retry"
          onAction={() => refetch()}
          className="mt-12"
        />
      ) : null}

      {!isLoading && !isFetching && !isError ? (
        hasItems ? (
          <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
            <div>
              <CartList items={data!.items} />
              <Link
                to="/"
                className="mt-6 inline-flex items-center text-sm font-medium text-primary hover:underline"
              >
                Continue shopping →
              </Link>
            </div>
            <aside className="sticky top-24 h-fit rounded-3xl border border-white/60 bg-white/70 p-6 shadow-xl backdrop-blur-lg">
              <h2 className="text-lg font-semibold text-slate-900">Order summary</h2>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Subtotal</span>
                  <Currency amount={subtotal} className="text-base font-semibold text-slate-900" />
                </div>
                <p className="text-xs text-slate-400">Taxes and shipping are omitted for this mock flow.</p>
              </div>
              <Button
                type="button"
                size="lg"
                className="mt-6 w-full"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
              </Button>
            </aside>
          </div>
        ) : (
          <EmptyState
            title="Your cart is empty"
            description="Add products to your cart to preview the checkout experience."
            actionLabel="Browse products"
            onAction={() => navigate('/')}
            className="mt-12"
          />
        )
      ) : null}
    </section>
  );
};
