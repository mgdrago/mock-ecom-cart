
import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { QuantityStepper } from './QuantityStepper';
import { Currency } from './Currency';
import { type Product } from '@/lib/api';
import { useCartMutation } from '@/lib/hooks';

type ProductCardProps = {
  product: Product;
};

export const ProductCard = ({ product }: ProductCardProps) => {
  const [quantity, setQuantity] = useState(1);
  const cartMutation = useCartMutation();
  const isOutOfStock = product.stock <= 0;

  return (
    <Card className="flex h-full flex-col card-hover">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 ease-out hover:scale-105"
          loading="lazy"
        />
        <Badge
          variant={isOutOfStock ? 'error' : 'success'}
          className="absolute left-4 top-4 shadow-sm"
        >
          {isOutOfStock ? 'Out of Stock' : `${product.stock} in stock`}
        </Badge>
      </div>
      <CardHeader>
        <CardTitle className="flex items-start justify-between gap-3">
          <span className="line-clamp-2 text-lg">{product.name}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="line-clamp-2 text-sm text-slate-600">{product.description}</p>
        <div className="flex items-center justify-between">
          <Currency amount={product.price} className="text-lg font-semibold text-slate-900" />
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <QuantityStepper
            value={quantity}
            max={product.stock}
            onChange={setQuantity}
            disabled={isOutOfStock || cartMutation.isPending}
          />
          <Button
            type="button"
            variant="primary"
            size="lg"
            className="flex min-w-[9rem] flex-1 items-center justify-center gap-2 whitespace-nowrap bg-gradient-to-r from-blue-600 to-indigo-500 hover:from-blue-700 hover:to-indigo-600 shadow-lift text-white"
            onClick={() => cartMutation.mutate({ productId: product.id, qty: quantity })}
            disabled={isOutOfStock}
            isLoading={cartMutation.isPending}
          >
            <ShoppingBag className="h-5 w-5" aria-hidden />
            <span className="text-sm font-semibold">Add to cart</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
