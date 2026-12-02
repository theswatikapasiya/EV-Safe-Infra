import { BatteryCharging, Calendar, Plug, Zap } from 'lucide-react';

import type { Vehicle } from '@/features/owner-portal/vehicles/types/vehicle.types';
import { VehicleStatusBadge } from '@/features/owner-portal/dashboard/components/VehicleStatusBadge';
import { cn } from '@/utils/cn';

export interface VehicleListCardProps {
  vehicle: Vehicle;
  selected: boolean;
  onSelect: (vehicle: Vehicle) => void;
}

export function VehicleListCard({
  vehicle,
  selected,
  onSelect,
}: VehicleListCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(vehicle)}
      aria-pressed={selected}
      className={cn(
        'w-full cursor-pointer rounded-lg border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        selected
          ? 'border-primary bg-accent-subtle/40 shadow-xs'
          : 'border-border bg-surface hover:border-border-strong hover:bg-muted/30',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              {vehicle.manufacturer} {vehicle.model}
            </h3>
            <span className="rounded-sm border border-border bg-background px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground">
              {vehicle.vehicleType}
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {vehicle.registrationNumber}
          </p>
        </div>

        <VehicleStatusBadge status={vehicle.verificationStatus} />
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs sm:grid-cols-4">
        <div className="flex items-center gap-1.5 text-secondary-foreground">
          <BatteryCharging
            className="size-3.5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span className="text-metric font-medium text-foreground">
            {vehicle.technicalSpecs.batteryCapacityKwh} kWh
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-secondary-foreground">
          <Plug className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span className="font-mono font-medium text-foreground">
            {vehicle.technicalSpecs.connectorType}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-secondary-foreground">
          <Zap className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span className="text-metric font-medium text-foreground">
            {vehicle.technicalSpecs.maxChargingPowerKw} kW max
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {vehicle.registrationDateIso ?? 'Draft (Not submitted)'}
          </span>
        </div>
      </div>
    </button>
  );
}

