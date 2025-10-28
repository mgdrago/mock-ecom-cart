import { formatCurrency } from '@/lib/utils';

type CurrencyProps = {
  amount: number;
  className?: string;
};

export const Currency = ({ amount, className }: CurrencyProps) => (
  <span className={className}>{formatCurrency(amount)}</span>
);
