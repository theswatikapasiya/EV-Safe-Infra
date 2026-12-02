import * as React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { ROUTES } from '@/config/app';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/services/auth/auth.service';
import { LoadingState } from '@/components/common/LoadingState';

export interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: readonly UserRole[];
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { status, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm">
          <LoadingState label="Verifying authenticated session..." />
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={ROUTES.login}
        state={{ from: location }}
        replace
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={ROUTES.forbidden}
        state={{ attemptedPath: location.pathname }}
        replace
      />
    );
  }

  return <>{children}</>;
}
