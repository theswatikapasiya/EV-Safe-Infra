import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

import type { BreadcrumbSegment } from '@/features/owner-portal/config/navigation';
import { cn } from '@/utils/cn';

export interface BreadcrumbsProps {
  items: BreadcrumbSegment[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center', className)}>
      <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        {items.map((segment, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${segment.label}-${index}`}
              className="flex items-center gap-1"
            >
              {index > 0 ? (
                <ChevronRight
                  className="size-3.5 shrink-0 text-muted-foreground/70"
                  aria-hidden="true"
                />
              ) : null}

              {segment.to && !isLast ? (
                <Link
                  to={segment.to}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {segment.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(
                    isLast ? 'font-medium text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {segment.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

