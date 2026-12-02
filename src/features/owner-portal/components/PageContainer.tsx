import * as React from 'react';

import { PageHeader } from '@/components/common/PageHeader';
import { cn } from '@/utils/cn';

export interface PageContainerProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function PageContainer({
  title,
  description,
  eyebrow,
  actions,
  children,
  className,
}: PageContainerProps) {
  return (
    <div className={cn('mx-auto w-full max-w-5xl space-y-6', className)}>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={actions}
      />
      <div>{children}</div>
    </div>
  );
}

