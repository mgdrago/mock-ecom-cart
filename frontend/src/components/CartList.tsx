import { Trash2 } from 'lucide-react';
import { QuantityStepper } from './QuantityStepper';
import { Button } from './ui/button';
import { Currency } from './Currency';
import type { CartItem } from '@/lib/api';
import { useCartMutation, useRemoveFromCart } from '@/lib/hooks';

type CartListProps = {
  items: CartItem[];
  isUpdating?: boolean;
};

export const CartList = ({ items, isUpdating = false }: CartListProps) => {
  const updateMutation = useCartMutation();
  const removeMutation = useRemoveFromCart();

  const handleQuantityChange = (productId: string, qty: number) => {
    updateMutation.mutate({ productId, qty });
  };

  const handleRemove = (productId: string) => {
    removeMutation.mutate(productId);
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div
          key={item.product.id}
          className="flex flex-col gap-4 rounded-2xl border border-white/60 bg-white/75 p-4 shadow-xl backdrop-blur-lg md:flex-row md:items-center md:gap-6"
        >
          <img
            src={item.product.imageUrl}
            alt={item.product.name}
            className="h-20 w-20 rounded-xl object-cover"
            loading="lazy"
          />
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{item.product.name}</h3>
                <p className="text-sm text-slate-500 line-clamp-2">{item.product.description}</p>
              </div>
              <Currency amount={item.product.price} className="text-sm font-semibold text-slate-700" />
            </div>
            <div className="flex items-center justify-between gap-4">
              <QuantityStepper
                value={item.qty}
                max={item.product.stock}
                onChange={(qty) => handleQuantityChange(item.product.id, qty)}
                disabled={isUpdating || updateMutation.isPending}
              />
              <div className="flex items-center gap-3">
                <Currency amount={item.lineTotal} className="text-base font-semibold text-slate-900" />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-rose-600 hover:text-rose-700"
                  onClick={() => handleRemove(item.product.id)}
                  disabled={isUpdating || removeMutation.isPending}
                  aria-label={`Remove ${item.product.name} from cart`}
                >
                  <Trash2 className="h-5 w-5" aria-hidden />
                </Button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
