import * as React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function ErrorState({
  title = 'Unable to load resource',
  description = 'An unexpected error occurred while communicating with the service.',
  onRetry,
  retryLabel = 'Retry',
  icon,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-destructive-border bg-destructive-subtle/40 px-6 py-10 text-center',
        className,
      )}
    >
      <div className="mb-3 flex size-10 items-center justify-center rounded-md border border-destructive-border bg-destructive-subtle text-destructive">
        {icon ?? <AlertTriangle className="size-4" aria-hidden="true" />}
      </div>
      <p className="text-section-heading text-foreground">{title}</p>
      <p className="mt-1 max-w-md text-secondary text-muted-foreground">
        {description}
      </p>
      {onRetry ? (
        <div className="mt-4">
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RotateCw className="size-3.5" aria-hidden="true" />
            {retryLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

