import * as React from 'react';
import { Tooltip as RadixTooltip } from 'radix-ui';

import { cn } from '@/utils/cn';

export const TooltipProvider = RadixTooltip.Provider;
export const Tooltip = RadixTooltip.Root;
export const TooltipTrigger = RadixTooltip.Trigger;

export const TooltipContent = React.forwardRef<
  React.ComponentRef<typeof RadixTooltip.Content>,
  React.ComponentPropsWithoutRef<typeof RadixTooltip.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <RadixTooltip.Portal>
    <RadixTooltip.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        'z-50 max-w-xs rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 text-xs text-foreground shadow-md',
        className,
      )}
      {...props}
    />
  </RadixTooltip.Portal>
));

TooltipContent.displayName = 'TooltipContent';

