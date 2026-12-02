import { Loader2 } from 'lucide-react';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils/cn';

export interface LoadingStateProps {
  label?: string;
  rows?: number;
  variant?: 'spinner' | 'skeleton';
  className?: string;
}

export function LoadingState({
  label = 'Loading infrastructure data...',
  rows = 3,
  variant = 'spinner',
  className,
}: LoadingStateProps) {
  if (variant === 'skeleton') {
    return (
      <div
        aria-busy="true"
        aria-label={label}
        className={cn(
          'space-y-2.5 rounded-lg border border-border bg-surface p-5',
          className,
        )}
      >
        <Skeleton className="h-4 w-1/3" />
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} className="h-3.5 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center justify-center gap-2.5 rounded-lg border border-border bg-surface px-6 py-10 text-secondary text-muted-foreground',
        className,
      )}
    >
      <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

