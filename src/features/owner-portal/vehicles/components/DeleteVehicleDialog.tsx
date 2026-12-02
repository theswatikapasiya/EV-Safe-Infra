import { AlertTriangle } from 'lucide-react';

import type { Vehicle } from '@/features/owner-portal/vehicles/types/vehicle.types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export interface DeleteVehicleDialogProps {
  vehicle: Vehicle | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmDelete: (vehicleId: string) => Promise<void>;
  deleting?: boolean;
}

export function DeleteVehicleDialog({
  vehicle,
  open,
  onOpenChange,
  onConfirmDelete,
  deleting = false,
}: DeleteVehicleDialogProps) {
  if (!vehicle) {
    return null;
  }

  const handleConfirm = async () => {
    await onConfirmDelete(vehicle.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-2 flex size-9 items-center justify-center rounded-md border border-destructive-border bg-destructive-subtle text-destructive">
            <AlertTriangle className="size-4" aria-hidden="true" />
          </div>
          <DialogTitle>Remove Vehicle</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove{' '}
            <strong className="font-semibold text-foreground">
              {vehicle.manufacturer} {vehicle.model}
            </strong>{' '}
            (
            <span className="font-mono text-foreground">
              {vehicle.registrationNumber}
            </span>
            )?
          </DialogDescription>
        </DialogHeader>

        <p className="mt-3 rounded-md border border-border bg-muted/50 p-3 text-xs leading-relaxed text-secondary-foreground">
          Removing this vehicle will delete it from your demo vehicle list in
          this browser session. You can re-register a vehicle anytime.
        </p>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => void handleConfirm()}
            loading={deleting}
          >
            Remove Vehicle
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

