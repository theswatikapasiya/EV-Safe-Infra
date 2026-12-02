import * as React from 'react';
import { Eye, Search, ShieldAlert, Users } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import type { AccountStatus, UserRole } from '@/services/auth/auth.service';
import { formatUtcTimestamp } from '@/utils/format';
import { ConfirmActionDialog } from '@/components/common/ConfirmActionDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useAdminUsers,
  useUpdateAdminUserRole,
  useUpdateAdminUserStatus,
} from '@/features/admin-portal/hooks/useAdminPortal';
import type { AdminUserRecord } from '@/features/admin-portal/services/admin.service';

type PendingMutation =
  | { type: 'role'; user: AdminUserRecord; nextRole: UserRole }
  | { type: 'status'; user: AdminUserRecord; nextStatus: AccountStatus };

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { pushToast } = useToast();
  const [search, setSearch] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState<UserRole | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = React.useState<AccountStatus | 'ALL'>('ALL');
  const [selectedUser, setSelectedUser] = React.useState<AdminUserRecord | null>(
    null,
  );
  const [pendingAction, setPendingAction] = React.useState<PendingMutation | null>(
    null,
  );

  const { data: users, isLoading, isError, error, refetch } = useAdminUsers({
    search: search.trim() || undefined,
    role: roleFilter === 'ALL' ? undefined : roleFilter,
    accountStatus: statusFilter === 'ALL' ? undefined : statusFilter,
  });

  const updateRoleMutation = useUpdateAdminUserRole();
  const updateStatusMutation = useUpdateAdminUserStatus();

  const handleConfirm = async () => {
    if (!pendingAction) return;
    const action = pendingAction;
    setPendingAction(null);
    try {
      if (action.type === 'role') {
        await updateRoleMutation.mutateAsync({
          userId: action.user.id,
          role: action.nextRole,
        });
        pushToast({
          tone: 'success',
          title: 'Role updated',
          description: `${action.user.email} is now ${action.nextRole}.`,
        });
      } else {
        await updateStatusMutation.mutateAsync({
          userId: action.user.id,
          accountStatus: action.nextStatus,
        });
        pushToast({
          tone: 'success',
          title: 'Account status updated',
          description: `${action.user.email} marked ${action.nextStatus}.`,
        });
      }
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'User modification blocked',
        description:
          err instanceof Error ? err.message : 'Unable to modify user account.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Identity & Role Governance"
        title="User Management"
        description="Review registered users, assign operational roles, and control account activation with backend self-lockout safeguards and audit logging."
      />

      <div className="flex items-start gap-2.5 rounded-lg border border-border bg-surface p-3.5 text-xs text-muted-foreground">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Self-demotion, self-suspension, and disabling the last active Administrator are blocked by backend authorization guards and logged in Audit Logs.
        </span>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or ID..."
            aria-label="Search users"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter users by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | 'ALL')}
            className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
          >
            <option value="ALL">All Roles</option>
            <option value="EV_OWNER">EV_OWNER</option>
            <option value="STATION_OPERATOR">STATION_OPERATOR</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <select
            aria-label="Filter users by account status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as AccountStatus | 'ALL')
            }
            className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="SUSPENDED">SUSPENDED</option>
            <option value="DISABLED">DISABLED</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingState variant="skeleton" rows={6} />
      ) : isError ? (
        <ErrorState
          title="Unable to load users"
          description={
            error instanceof Error ? error.message : 'Could not load user directory.'
          }
          onRetry={() => void refetch()}
        />
      ) : !users || users.length === 0 ? (
        <EmptyState
          icon={<Users className="size-4" aria-hidden="true" />}
          title="No matching users"
          description="No registered users matched the active search/filter criteria."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Account Status</TableHead>
                <TableHead>Registered</TableHead>
                <TableHead>Role Assignment</TableHead>
                <TableHead>Status Control</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => {
                const isSelf = currentUser?.id === u.id;
                return (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                        <span>{u.fullName}</span>
                        {isSelf ? (
                          <Badge variant="outline" className="font-mono text-[10px]">
                            YOU
                          </Badge>
                        ) : null}
                      </div>
                      <div className="text-[11px] text-muted-foreground">{u.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono text-[10px]">
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={
                          u.accountStatus === 'ACTIVE'
                            ? 'operational'
                            : u.accountStatus === 'SUSPENDED'
                              ? 'degraded'
                              : 'critical'
                        }
                        label={u.accountStatus}
                      />
                    </TableCell>
                    <TableCell className="text-metric whitespace-nowrap text-xs text-muted-foreground">
                      {formatUtcTimestamp(u.createdAt)}
                    </TableCell>
                    <TableCell>
                      <select
                        aria-label={`Change role for ${u.email}`}
                        disabled={isSelf || updateRoleMutation.isPending}
                        value={u.role}
                        onChange={(e) => {
                          const nextRole = e.target.value as UserRole;
                          if (nextRole !== u.role) {
                            setPendingAction({ type: 'role', user: u, nextRole });
                          }
                        }}
                        className="h-8 rounded-md border border-border bg-background px-2 font-mono text-[11px] text-foreground disabled:opacity-50"
                      >
                        <option value="EV_OWNER">EV_OWNER</option>
                        <option value="STATION_OPERATOR">STATION_OPERATOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1.5">
                        {u.accountStatus === 'ACTIVE' ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isSelf || updateStatusMutation.isPending}
                            onClick={() =>
                              setPendingAction({
                                type: 'status',
                                user: u,
                                nextStatus: 'SUSPENDED',
                              })
                            }
                          >
                            Suspend
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={isSelf || updateStatusMutation.isPending}
                            onClick={() =>
                              setPendingAction({
                                type: 'status',
                                user: u,
                                nextStatus: 'ACTIVE',
                              })
                            }
                          >
                            Activate
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedUser(u)}
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* User Detail Dialog */}
      <Dialog
        open={Boolean(selectedUser)}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User Account Details</DialogTitle>
            <DialogDescription>
              Authoritative user record and station assignments.
            </DialogDescription>
          </DialogHeader>
          {selectedUser ? (
            <dl className="grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Account ID</dt>
                <dd className="font-mono text-foreground">{selectedUser.id}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd className="text-foreground">{selectedUser.email}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Role</dt>
                <dd className="font-mono text-foreground">{selectedUser.role}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Account Status</dt>
                <dd className="font-mono text-foreground">
                  {selectedUser.accountStatus}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted-foreground">Assigned Station IDs</dt>
                <dd className="mt-1 font-mono text-foreground">
                  {selectedUser.assignedStationIds.length > 0
                    ? selectedUser.assignedStationIds.join(', ')
                    : 'None'}
                </dd>
              </div>
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>

      {pendingAction ? (
        <ConfirmActionDialog
          open={Boolean(pendingAction)}
          onOpenChange={(open) => {
            if (!open) setPendingAction(null);
          }}
          title={
            pendingAction.type === 'role'
              ? `Change role for ${pendingAction.user.email}?`
              : `Update status for ${pendingAction.user.email}?`
          }
          description={
            pendingAction.type === 'role'
              ? `Assign role ${pendingAction.nextRole} (was ${pendingAction.user.role}). This privileged action is persisted in Audit Logs.`
              : `Transition account status to ${pendingAction.nextStatus}. Inactive accounts are blocked at API authentication boundaries.`
          }
          confirmLabel="Apply Change"
          tone={
            pendingAction.type === 'status' && pendingAction.nextStatus !== 'ACTIVE'
              ? 'destructive'
              : 'default'
          }
          isPending={updateRoleMutation.isPending || updateStatusMutation.isPending}
          onConfirm={handleConfirm}
        />
      ) : null}
    </div>
  );
}
