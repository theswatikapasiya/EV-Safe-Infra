import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { getDefaultRouteForRole, ROLE_LABELS, ROLE_PORTAL_NAMES } from '@/config/roles';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';

export function ForbiddenPage() {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const attemptedPath = (location.state as { attemptedPath?: string } | null)?.attemptedPath;

  const destination = isAuthenticated && user
    ? getDefaultRouteForRole(user.role)
    : ROUTES.login;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-lg rounded-lg border border-border bg-surface p-6 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-destructive-border bg-destructive-subtle text-destructive">
            <ShieldAlert className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs uppercase tracking-wider text-destructive">
              HTTP 403 · Role Access Denied
            </p>
            <h1 className="mt-1 text-lg font-semibold text-foreground">
              Access Forbidden for Current Role
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {user
                ? `Your authenticated role (${ROLE_LABELS[user.role]}) is not permitted to open${attemptedPath ? ` "${attemptedPath}"` : ' this route'}. Backend API authorization also enforces this boundary independently.`
                : 'You do not have permission to view this resource.'}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
          <Button asChild size="sm">
            <Link to={destination}>
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>
                {user
                  ? `Return to ${ROLE_PORTAL_NAMES[user.role]}`
                  : 'Sign In'}
              </span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to={ROUTES.root}>Public Landing Page</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

