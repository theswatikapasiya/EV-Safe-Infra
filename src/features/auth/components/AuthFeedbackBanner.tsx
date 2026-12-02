import * as React from 'react';
import { AlertCircle, Info } from 'lucide-react';

import { cn } from '@/utils/cn';

export interface AuthFeedbackBannerProps {
  tone: 'demo' | 'error';
  title: string;
  message: string;
  action?: React.ReactNode;
  className?: string;
}

export function AuthFeedbackBanner({
  tone,
  title,
  message,
  action,
  className,
}: AuthFeedbackBannerProps) {
  const isError = tone === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live="polite"
      className={cn(
        'flex items-start gap-2.5 rounded-md border px-3.5 py-3 text-xs leading-relaxed',
        isError
          ? 'border-destructive-border bg-destructive-subtle text-destructive'
          : 'border-info-border bg-info-subtle text-foreground',
        className,
      )}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
      ) : (
        <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
      )}
      <div className="min-w-0">
        <p className="font-semibold text-foreground">{title}</p>
        <p className="mt-0.5 text-secondary-foreground">{message}</p>
        {action ? <div className="mt-2.5">{action}</div> : null}
      </div>
    </div>
  );
}

