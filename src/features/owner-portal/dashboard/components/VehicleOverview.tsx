import { Link } from 'react-router-dom';
import { BatteryCharging, Car, Plug, Plus } from 'lucide-react';

import { ROUTES } from '@/config/app';
import type { Vehicle } from '@/features/owner-portal/vehicles/types/vehicle.types';
import { VehicleStatusBadge } from '@/features/owner-portal/dashboard/components/VehicleStatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface VehicleOverviewProps {
  vehicle: Vehicle | null;
}

export function VehicleOverview({ vehicle }: VehicleOverviewProps) {
  if (!vehicle) {
    return (
      <EmptyState
        icon={<Car className="size-4" aria-hidden="true" />}
        title="No vehicle registered"
        description="Register your electric vehicle to access charging services."
        className="h-full"
        action={
          <Button asChild size="sm">
            <Link to={ROUTES.app.vehiclesRegister}>
              <Plus className="size-3.5" aria-hidden="true" />
              <span>Register Vehicle</span>
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <section
      aria-label="Registered vehicle overview"
      className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-label uppercase tracking-wider text-muted-foreground">
              Primary Vehicle
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              Registered
            </Badge>
          </div>
          <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">
            {vehicle.manufacturer} {vehicle.model}
          </h2>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            Reg: {vehicle.registrationNumber}
          </p>
        </div>

        <VehicleStatusBadge status={vehicle.verificationStatus} />
      </div>

      {/* Restrained EV Silhouette Illustration + Specs */}
      <div className="mt-5 grid items-center gap-4 rounded-md border border-border bg-background/70 p-4 sm:grid-cols-12">
        <div className="flex items-center justify-center sm:col-span-5">
          <svg
            viewBox="0 0 220 90"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto w-full max-w-[190px]"
            role="img"
            aria-label={`${vehicle.manufacturer} ${vehicle.model} silhouette`}
          >
            <line
              x1="10"
              y1="74"
              x2="210"
              y2="74"
              className="stroke-border"
              strokeWidth="1.4"
            />
            <path
              d="M26 57C26 48 31 39 43 35L72 20C80 15 92 13 108 13H145C159 13 172 18 182 26L198 37C206 40 210 47 210 55V64C210 67 207 70 203 70H189M150 70H79M44 70H32C28 70 26 67 26 64V57Z"
              className="fill-surface stroke-foreground"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M76 35L91 21H141C151 21 160 25 170 33L175 35H76Z"
              className="fill-primary/10 stroke-border-strong"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle
              cx="61"
              cy="70"
              r="12"
              className="fill-surface stroke-foreground"
              strokeWidth="1.6"
            />
            <circle cx="61" cy="70" r="4.5" className="fill-primary/25" />
            <circle
              cx="168"
              cy="70"
              r="12"
              className="fill-surface stroke-foreground"
              strokeWidth="1.6"
            />
            <circle cx="168" cy="70" r="4.5" className="fill-primary/25" />
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:col-span-7">
          <div className="rounded-sm border border-border bg-surface p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <BatteryCharging className="size-3.5 text-primary" aria-hidden="true" />
              <span>Battery</span>
            </div>
            <p className="text-metric mt-1 text-sm font-semibold text-foreground">
              {vehicle.technicalSpecs.batteryCapacityKwh} kWh
            </p>
          </div>

          <div className="rounded-sm border border-border bg-surface p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Plug className="size-3.5 text-primary" aria-hidden="true" />
              <span>Connector</span>
            </div>
            <p className="mt-1 font-mono text-sm font-semibold text-foreground">
              {vehicle.technicalSpecs.connectorType}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
        <span className="text-muted-foreground">
          Synced from your registered vehicle profile.
        </span>
        <Link
          to={ROUTES.app.vehicles}
          className="font-medium text-primary hover:underline"
        >
          Manage Vehicles
        </Link>
      </div>
    </section>
  );
}

