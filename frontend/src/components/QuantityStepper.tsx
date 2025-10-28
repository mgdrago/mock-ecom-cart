

import { Minus, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { useUIStore } from '@/store/uiStore';
import { cn } from '@/lib/utils';

type QuantityStepperProps = {
  value: number;
  max: number;
  min?: number;
  onChange: (value: number) => void;
  className?: string;
  disabled?: boolean;
};

export const QuantityStepper = ({
  value,
  max,
  min = 1,
  onChange,
  className,
  disabled = false,
}: QuantityStepperProps) => {
  const showToast = useUIStore((state) => state.showToast);

  const handleDecrement = () => {
    if (value <= min) {
      showToast({
        title: 'Minimum quantity reached',
        description: `You must keep at least ${min} item${min === 1 ? '' : 's'} in the cart.`,
        variant: 'default',
      });
      return;
    }
    onChange(value - 1);
  };

  const handleIncrement = () => {
    if (value >= max) {
      showToast({
        title: 'Limited stock',
        description: 'You reached the available stock for this item.',
        variant: 'warning',
      });
      return;
    }
    onChange(value + 1);
  };

  return (
    <div className={cn('flex items-center gap-2 rounded-full border border-white/50 bg-white/70 px-2 py-1 backdrop-blur-lg shadow-sm', className)}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={handleDecrement}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" aria-hidden />
      </Button>
      <span className="min-w-[2ch] text-center text-sm font-semibold text-slate-700">{value}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={handleIncrement}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
        title={value >= max ? 'No more stock available' : undefined}
      >
        <Plus className="h-4 w-4" aria-hidden />
      </Button>
    </div>
  );
};
