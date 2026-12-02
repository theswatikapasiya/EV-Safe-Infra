import * as React from 'react';
import { Building2, Plus, Trash2 } from 'lucide-react';

import { useToast } from '@/hooks/useToast';
import { ConfirmActionDialog } from '@/components/common/ConfirmActionDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useAdminStations,
  useAdminUsers,
  useAssignAdminOperator,
  useRemoveAdminOperator,
} from '@/features/admin-portal/hooks/useAdminPortal';
import type { AdminStationRecord } from '@/features/admin-portal/services/admin.service';
import { StationStatusBadge } from '@/features/owner-portal/stations/components/StationStatusBadge';

export function AdminStationsPage() {
  const { pushToast } = useToast();
  const { data: stationRecords, isLoading, isError, error, refetch } =
    useAdminStations();
  const { data: operatorUsers } = useAdminUsers({ role: 'STATION_OPERATOR' });
  const assignMutation = useAssignAdminOperator();
  const removeMutation = useRemoveAdminOperator();

  const [assignModalStation, setAssignModalStation] =
    React.useState<AdminStationRecord | null>(null);
  const [selectedOperatorId, setSelectedOperatorId] = React.useState('');
  const [removeTarget, setRemoveTarget] = React.useState<{
    stationId: string;
    userId: string;
    email: string;
  } | null>(null);

  const handleAssign = async () => {
    if (!assignModalStation || !selectedOperatorId) return;
    try {
      await assignMutation.mutateAsync({
        stationId: assignModalStation.station.stationId,
        operatorUserId: selectedOperatorId,
      });
      pushToast({
        tone: 'success',
        title: 'Operator assigned',
        description: `Granted station scope on ${assignModalStation.station.stationId}.`,
      });
      setAssignModalStation(null);
      setSelectedOperatorId('');
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Assignment failed',
        description: err instanceof Error ? err.message : 'Unable to assign operator.',
      });
    }
  };

  const handleRemove = async () => {
    if (!removeTarget) return;
    const target = removeTarget;
    setRemoveTarget(null);
    try {
      await removeMutation.mutateAsync({
        stationId: target.stationId,
        userId: target.userId,
      });
      pushToast({
        tone: 'info',
        title: 'Operator unassigned',
        description: `Removed ${target.email} from ${target.stationId}.`,
      });
    } catch (err) {
      pushToast({
        tone: 'error',
        title: 'Unassignment failed',
        description: err instanceof Error ? err.message : 'Unable to remove assignment.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Infrastructure"
        title="Stations & Operator Assignments"
        description="Manage platform charging stations and bind STATION_OPERATOR accounts to explicit station scopes."
      />

      {isLoading ? (
        <LoadingState variant="skeleton" rows={6} />
      ) : isError ? (
        <ErrorState
          title="Unable to load stations"
          description={
            error instanceof Error ? error.message : 'Could not fetch station inventory.'
          }
          onRetry={() => void refetch()}
        />
      ) : !stationRecords || stationRecords.length === 0 ? (
        <EmptyState
          icon={<Building2 className="size-4" aria-hidden="true" />}
          title="No charging stations seeded"
          description="Run the backend seed command to populate EVSafeInfra stations."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Station</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Bays</TableHead>
                <TableHead>Assigned Operators</TableHead>
                <TableHead className="text-right">Manage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stationRecords.map((item) => (
                <TableRow key={item.station.stationId}>
                  <TableCell>
                    <div className="text-xs font-semibold text-foreground">
                      {item.station.name}
                    </div>
                    <div className="font-mono text-[11px] text-muted-foreground">
                      {item.station.stationId}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-secondary-foreground">
                    {item.station.locality}, {item.station.city}
                  </TableCell>
                  <TableCell>
                    <StationStatusBadge status={item.station.operationalStatus} />
                  </TableCell>
                  <TableCell className="text-metric text-right text-xs text-foreground">
                    {item.station.availableChargerCount} / {item.station.chargerCount}
                  </TableCell>
                  <TableCell>
                    {item.assignedOperators.length === 0 ? (
                      <span className="text-xs text-muted-foreground">Unassigned</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {item.assignedOperators.map((op) => (
                          <Badge
                            key={op.userId}
                            variant="secondary"
                            className="gap-1.5 font-mono text-[10px]"
                          >
                            <span>{op.email}</span>
                            <button
                              type="button"
                              aria-label={`Remove ${op.email} from ${item.station.stationId}`}
                              onClick={() =>
                                setRemoveTarget({
                                  stationId: item.station.stationId,
                                  userId: op.userId,
                                  email: op.email,
                                })
                              }
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="size-3" aria-hidden="true" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setAssignModalStation(item);
                        setSelectedOperatorId(operatorUsers?.[0]?.id ?? '');
                      }}
                    >
                      <Plus className="size-3" aria-hidden="true" />
                      <span>Assign Operator</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={Boolean(assignModalStation)}
        onOpenChange={(open) => {
          if (!open) setAssignModalStation(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Station Operator</DialogTitle>
            <DialogDescription>
              Grant explicit management scope on {assignModalStation?.station.name} (
              {assignModalStation?.station.stationId}).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <label
              htmlFor="operator-select"
              className="block text-xs font-medium text-foreground"
            >
              Select STATION_OPERATOR Account
            </label>
            <select
              id="operator-select"
              value={selectedOperatorId}
              onChange={(e) => setSelectedOperatorId(e.target.value)}
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs text-foreground"
            >
              {(operatorUsers ?? []).length === 0 ? (
                <option value="">No STATION_OPERATOR accounts available</option>
              ) : (
                (operatorUsers ?? []).map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.fullName} ({op.email})
                  </option>
                ))
              )}
            </select>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAssignModalStation(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!selectedOperatorId || assignMutation.isPending}
              onClick={() => void handleAssign()}
            >
              {assignMutation.isPending ? 'Assigning...' : 'Confirm Assignment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {removeTarget ? (
        <ConfirmActionDialog
          open={Boolean(removeTarget)}
          onOpenChange={(open) => {
            if (!open) setRemoveTarget(null);
          }}
          title={`Remove operator from ${removeTarget.stationId}?`}
          description={`${removeTarget.email} will immediately lose STATION_OPERATOR access to ${removeTarget.stationId}.`}
          confirmLabel="Remove Assignment"
          tone="destructive"
          isPending={removeMutation.isPending}
          onConfirm={handleRemove}
        />
      ) : null}
    </div>
  );
}
