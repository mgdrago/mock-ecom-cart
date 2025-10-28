import { ReactNode } from 'react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

type EmptyStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
  className?: string;
};

export const EmptyState = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className,
}: EmptyStateProps) => (
  <div className={cn('flex flex-col items-center gap-3 rounded-3xl border border-dashed border-white/50 bg-white/70 p-10 text-center shadow-xl backdrop-blur-lg', className)}>
    {icon ? <div className="text-primary">{icon}</div> : null}
    <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
    {description ? <p className="max-w-sm text-sm text-slate-500">{description}</p> : null}
    {actionLabel && onAction ? (
      <Button variant="primary" size="md" onClick={onAction} className="mt-2">
        {actionLabel}
      </Button>
    ) : null}
  </div>
);
