import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/EmptyState';
import { Currency } from '@/components/Currency';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCartQuery, useCheckout } from '@/lib/hooks';
import type { CheckoutReceipt } from '@/lib/api';

const checkoutFormSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Enter a valid email'),
});

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export const Checkout = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch, isFetching } = useCartQuery();
  const checkout = useCheckout();
  const [receiptDialog, setReceiptDialog] = useState<CheckoutReceipt | null>(null);
  const [isDialogOpen, setDialogOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
    },
  });

  const cartItems = data?.items ?? [];
  const subtotal = data?.subtotal ?? 0;
  const isCartEmpty = cartItems.length === 0;

  const itemsPreview = useMemo(
    () =>
      cartItems.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        qty: item.qty,
        price: item.product.price,
        lineTotal: item.lineTotal,
      })),
    [cartItems],
  );

  const onSubmit = async (values: CheckoutFormValues) => {
    if (isCartEmpty) return;

    const receipt = await checkout.mutateAsync({
      cartItems: cartItems.map((item) => ({
        productId: item.product.id,
        qty: item.qty,
      })),
      customer: values,
    });

    sessionStorage.setItem('mock-ecom-last-receipt', JSON.stringify(receipt));
    setReceiptDialog(receipt);
    setDialogOpen(true);
  };

  const handleViewReceipt = () => {
    if (!receiptDialog) return;
    setDialogOpen(false);
    navigate(`/receipt/${receiptDialog.orderId}`, { state: receiptDialog });
  };

  const handleNewOrder = () => {
    setDialogOpen(false);
    navigate('/');
  };

  if (isLoading || isFetching) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-12 text-center text-slate-500">
        Preparing checkout details...
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-12">
        <EmptyState
          title="Checkout unavailable"
          description="Unable to prepare checkout at this time."
          actionLabel="Retry"
          onAction={() => refetch()}
        />
      </section>
    );
  }

  if (isCartEmpty) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-12">
        <EmptyState
          title="Your cart is empty"
          description="Add items to your cart before checking out."
          actionLabel="Browse products"
          onAction={() => navigate('/')}
        />
      </section>
    );
  }

  return (
    <>
      <section className="mx-auto grid w-full max-w-5xl gap-8 rounded-[2.5rem] bg-white/70 px-4 py-8 shadow-2xl shadow-blue-100/40 backdrop-blur-xl ring-1 ring-white/60 md:grid-cols-[1.2fr_0.8fr] md:px-6 md:py-12">
        <form
          className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-xl backdrop-blur-lg"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-slate-900">Mock Checkout</h1>
            <p className="text-sm text-slate-500">
              Provide a name and email to view the generated receipt.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">
                Name
              </label>
              <Input id="name" autoComplete="name" {...register('name')} />
              {errors.name ? (
                <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                Email
              </label>
              <Input id="email" type="email" autoComplete="email" {...register('email')} />
              {errors.email ? (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              ) : null}
            </div>
          </div>

          <Button
            type="submit"
            className="mt-8 w-full"
            size="lg"
            disabled={!isValid || checkout.isPending}
            isLoading={checkout.isPending}
          >
            Generate Receipt
          </Button>
        </form>

        <aside className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-xl backdrop-blur-lg">
          <h2 className="text-lg font-semibold text-slate-900">Order review</h2>
          <div className="mt-4 space-y-4">
            {itemsPreview.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-800">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    Qty {item.qty} @ <Currency amount={item.price} />
                  </p>
                </div>
                <Currency amount={item.lineTotal} className="text-sm font-semibold text-slate-900" />
              </div>
            ))}
          </div>
          <div className="mt-6 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <Currency amount={subtotal} className="text-base font-semibold text-slate-900" />
            </div>
          </div>
        </aside>
      </section>

      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Receipt ready</DialogTitle>
            <DialogDescription>
              Share-ready receipt generated for {receiptDialog?.customer.name}.
            </DialogDescription>
          </DialogHeader>
          {receiptDialog ? (
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-center justify-between font-medium text-slate-800">
                <span>Order</span>
                <span>{receiptDialog.orderId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Total</span>
                <Currency amount={receiptDialog.total} className="font-semibold text-slate-900" />
              </div>
              <div>
                <p className="font-medium text-slate-800">Items</p>
                <ul className="mt-2 space-y-1">
                  {receiptDialog.items.map((item) => (
                    <li key={`${item.name}-${item.qty}`} className="flex items-center justify-between">
                      <span>
                        {item.name} - {item.qty}x
                      </span>
                      <Currency amount={item.lineTotal} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={handleNewOrder}>
              Start new order
            </Button>
            <Button type="button" onClick={handleViewReceipt}>
              View full receipt
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
