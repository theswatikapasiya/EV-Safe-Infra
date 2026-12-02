import { Settings, ShieldCheck, User } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { formatUtcTimestamp } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';

export function AdminSettingsPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Admin Account & Settings"
        description="Authenticated Administrator session details and platform configuration boundaries."
      />

      {user ? (
        <div className="rounded-lg border border-border bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <User className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  {user.fullName}
                </h2>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <StatusBadge
              status={user.accountStatus === 'ACTIVE' ? 'operational' : 'critical'}
              label={user.accountStatus}
            />
          </div>

          <dl className="mt-5 grid gap-4 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Account ID</dt>
              <dd className="mt-1 font-mono text-foreground">{user.id}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Authoritative Role</dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 font-mono font-medium text-foreground">
                <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
                <span>{user.role}</span>
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Created At</dt>
              <dd className="text-metric mt-1 text-foreground">
                {formatUtcTimestamp(user.createdAt)}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}

      <EmptyState
        icon={<Settings className="size-4" aria-hidden="true" />}
        title="Platform configuration settings (UI placeholder)"
        description="Environment secrets, CORS rules, and JWT lifetimes are configured server-side via environment variables to prevent client tampering."
      />
    </div>
  );
}

