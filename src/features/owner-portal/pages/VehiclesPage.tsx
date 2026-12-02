import * as React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Car, CheckCircle2, Info, Plus } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { ApiError } from '@/types/api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageContainer } from '@/features/owner-portal/components/PageContainer';
import { DeleteVehicleDialog } from '@/features/owner-portal/vehicles/components/DeleteVehicleDialog';
import { EditVehicleDialog } from '@/features/owner-portal/vehicles/components/EditVehicleDialog';
import { VehicleDetailsPanel } from '@/features/owner-portal/vehicles/components/VehicleDetailsPanel';
import { VehicleListCard } from '@/features/owner-portal/vehicles/components/VehicleListCard';
import {
  useDeleteVehicle,
  useSubmitExistingDraft,
  useUpdateVehicle,
  useVehicles,
} from '@/features/owner-portal/vehicles/hooks/useVehicles';
import type {
  Vehicle,
  VehicleEditInput,
} from '@/features/owner-portal/vehicles/types/vehicle.types';

export function VehiclesPage() {
  const { data: vehicles, isLoading, isError, error, refetch } = useVehicles();
  const updateVehicle = useUpdateVehicle();
  const deleteVehicle = useDeleteVehicle();
  const submitDraft = useSubmitExistingDraft();

  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [editingVehicle, setEditingVehicle] = React.useState<Vehicle | null>(
    null,
  );
  const [deletingVehicle, setDeletingVehicle] = React.useState<Vehicle | null>(
    null,
  );
  const [feedbackMessage, setFeedbackMessage] = React.useState<string | null>(
    null,
  );
  const [actionError, setActionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!vehicles || vehicles.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !vehicles.some((v) => v.id === selectedId)) {
      setSelectedId(vehicles[0].id);
    }
  }, [vehicles, selectedId]);

  const selectedVehicle =
    vehicles?.find((v) => v.id === selectedId) ?? vehicles?.[0] ?? null;

  const handleSaveEdit = async (id: string, input: VehicleEditInput) => {
    setActionError(null);
    try {
      const updated = await updateVehicle.mutateAsync({ id, input });
      setSelectedId(updated.id);
      setFeedbackMessage(
        `Updated ${updated.manufacturer} ${updated.model} (${updated.registrationNumber}).`,
      );
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : 'Unable to update vehicle.',
      );
      throw err;
    }
  };

  const handleConfirmDelete = async (id: string) => {
    setActionError(null);
    const target = vehicles?.find((v) => v.id === id);
    try {
      await deleteVehicle.mutateAsync(id);
      setFeedbackMessage(
        target
          ? `Removed ${target.manufacturer} ${target.model} (${target.registrationNumber}).`
          : 'Vehicle removed.',
      );
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : 'Unable to delete vehicle.',
      );
      throw err;
    }
  };

  const handleSubmitDraft = async (vehicle: Vehicle) => {
    setActionError(null);
    try {
      const updated = await submitDraft.mutateAsync(vehicle.id);
      setSelectedId(updated.id);
      setFeedbackMessage(
        `Submitted ${updated.manufacturer} ${updated.model} for verification review.`,
      );
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Unable to submit vehicle for verification.',
      );
    }
  };

  return (
    <PageContainer
      title="My Vehicles"
      description="Manage your electric vehicles and their registration status."
      actions={
        <Button asChild size="sm">
          <Link to={ROUTES.app.vehiclesRegister}>
            <Plus className="size-3.5" aria-hidden="true" />
            <span>Register Vehicle</span>
          </Link>
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2 rounded-md border border-border bg-surface px-3.5 py-2.5 text-xs text-secondary-foreground">
          <Badge variant="secondary" className="font-mono text-[10px]">
            APPLICATION WORKFLOW
          </Badge>
          <span className="inline-flex items-center gap-1.5">
            <Info className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>
              Vehicle records persist in PostgreSQL. Verification uses the application workflow only (not VAHAN/RTO).
            </span>
          </span>
        </div>

        {feedbackMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-md border border-success-border bg-success-subtle px-3.5 py-2.5 text-xs text-foreground"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2
                className="size-4 shrink-0 text-success"
                aria-hidden="true"
              />
              <span>{feedbackMessage}</span>
            </span>
            <button
              type="button"
              onClick={() => setFeedbackMessage(null)}
              className="cursor-pointer font-medium text-muted-foreground hover:text-foreground"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {actionError ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-md border border-destructive-border bg-destructive-subtle px-3.5 py-2.5 text-xs text-destructive"
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>{actionError}</span>
            </span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="cursor-pointer font-medium hover:underline"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {isLoading ? (
          <LoadingState variant="skeleton" rows={4} />
        ) : isError ? (
          <ErrorState
            title="Unable to load vehicles"
            description={
              error instanceof ApiError
                ? error.message
                : 'Could not retrieve your vehicle records from the backend.'
            }
            onRetry={() => void refetch()}
          />
        ) : !vehicles || vehicles.length === 0 ? (
          <EmptyState
            icon={<Car className="size-4" aria-hidden="true" />}
            title="No vehicles registered yet"
            description="Add your electric vehicle to EVSafeInfra to manage charging access and vehicle information."
            action={
              <Button asChild size="sm">
                <Link to={ROUTES.app.vehiclesRegister}>
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Register Vehicle</span>
                </Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
            <div className="space-y-3 lg:col-span-7">
              {vehicles.map((vehicle) => (
                <VehicleListCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  selected={selectedVehicle?.id === vehicle.id}
                  onSelect={(item) => setSelectedId(item.id)}
                />
              ))}
            </div>

            <div className="lg:col-span-5">
              {selectedVehicle ? (
                <VehicleDetailsPanel
                  vehicle={selectedVehicle}
                  onEdit={(item) => setEditingVehicle(item)}
                  onDelete={(item) => setDeletingVehicle(item)}
                  onSubmitDraft={(item) => void handleSubmitDraft(item)}
                  submittingDraft={submitDraft.isPending}
                />
              ) : null}
            </div>
          </div>
        )}
      </div>

      <EditVehicleDialog
        vehicle={editingVehicle}
        open={Boolean(editingVehicle)}
        onOpenChange={(open) => {
          if (!open) setEditingVehicle(null);
        }}
        onSave={handleSaveEdit}
      />

      <DeleteVehicleDialog
        vehicle={deletingVehicle}
        open={Boolean(deletingVehicle)}
        onOpenChange={(open) => {
          if (!open) setDeletingVehicle(null);
        }}
        onConfirmDelete={handleConfirmDelete}
        deleting={deleteVehicle.isPending}
      />
    </PageContainer>
  );
}
