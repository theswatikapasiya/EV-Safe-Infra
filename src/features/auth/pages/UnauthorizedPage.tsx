import { Link } from 'react-router-dom';
import { LockKeyhole, LogIn } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { Button } from '@/components/ui/button';

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-md rounded-lg border border-border bg-surface p-6 text-center shadow-xs">
        <div className="mx-auto flex size-11 items-center justify-center rounded-full border border-warning-border bg-warning-subtle text-warning">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </div>
        <p className="mt-4 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          HTTP 401 · Authentication Required
        </p>
        <h1 className="mt-1 text-xl font-semibold text-foreground">
          Sign in required
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Your session is missing, expired, or revoked. Sign in with verified EVSafeInfra credentials to access your role environment.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild size="sm">
            <Link to={ROUTES.login}>
              <LogIn className="size-3.5" aria-hidden="true" />
              <span>Go to Sign In</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to={ROUTES.root}>Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

