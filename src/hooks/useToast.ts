import * as React from 'react';

import {
  ToastContext,
  type ToastContextValue,
} from '@/app/providers/ToastProvider';

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}

