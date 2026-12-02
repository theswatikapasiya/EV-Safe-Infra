import { Link } from 'react-router-dom';
import { AlertCircle, Car, Plus } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { VehicleStatusBadge } from '@/features/owner-portal/dashboard/components/VehicleStatusBadge';
import type { Vehicle } from '@/features/owner-portal/vehicles/types/vehicle.types';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

const SELECT_CLASSES =
  'h-9 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/30';

export interface VehicleCompatibilityBarProps {
  vehicles: Vehicle[];
  selectedVehicle: Vehicle | null;
  onSelectVehicleId: (id: string) => void;
  compatibleOnly: boolean;
  onCompatibleOnlyChange: (checked: boolean) => void;
}

export function VehicleCompatibilityBar({
  vehicles,
  selectedVehicle,
  onSelectVehicleId,
  compatibleOnly,
  onCompatibleOnlyChange,
}: VehicleCompatibilityBarProps) {
  if (vehicles.length === 0) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-dashed border-border-strong bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs">
          <Car
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium text-foreground">
              Register a vehicle to discover charging stations compatible with
              your connector.
            </p>
            <p className="mt-0.5 text-muted-foreground">
              You can still browse all demo stations below.
            </p>
          </div>
        </div>

        <Button asChild size="sm" className="w-fit shrink-0">
          <Link to={ROUTES.app.vehiclesRegister}>
            <Plus className="size-3.5" aria-hidden="true" />
            <span>Register Vehicle</span>
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2.5 rounded-lg border border-border bg-surface p-4 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <Label
            htmlFor="station-vehicle-select"
            className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
          >
            <Car className="size-3.5 text-primary" aria-hidden="true" />
            <span>Check compatibility for:</span>
          </Label>

          <select
            id="station-vehicle-select"
            value={selectedVehicle?.id ?? ''}
            onChange={(e) => onSelectVehicleId(e.target.value)}
            className={SELECT_CLASSES}
          >
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.manufacturer} {vehicle.model} ·{' '}
                {vehicle.technicalSpecs.connectorType} (
                {vehicle.registrationNumber})
              </option>
            ))}
          </select>

          {selectedVehicle ? (
            <VehicleStatusBadge status={selectedVehicle.verificationStatus} />
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="stations-compatible-only"
            checked={compatibleOnly}
            onCheckedChange={(checked) =>
              onCompatibleOnlyChange(checked === true)
            }
          />
          <Label
            htmlFor="stations-compatible-only"
            className="cursor-pointer text-xs font-medium text-foreground"
          >
            Show compatible stations only
          </Label>
        </div>
      </div>

      {selectedVehicle && selectedVehicle.verificationStatus !== 'verified' ? (
        <div className="flex items-start gap-2 rounded-md border border-warning-border bg-warning-subtle/60 px-3 py-2 text-xs text-foreground">
          <AlertCircle
            className="mt-0.5 size-3.5 shrink-0 text-warning"
            aria-hidden="true"
          />
          <p>
            <strong>Unverified Vehicle (Demo Mode):</strong> Compatibility can
            be explored below, but this vehicle is not eligible to initiate a
            charging session until verified in the application workflow.
          </p>
        </div>
      ) : null}
    </div>
  );
}

