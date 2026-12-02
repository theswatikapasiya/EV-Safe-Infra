import {
  CheckCircle2,
  Clock,
  Edit3,
  FileCheck2,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';

import { getChargingEligibility } from '@/features/owner-portal/vehicles/utils/vehicleEligibility';
import type { Vehicle } from '@/features/owner-portal/vehicles/types/vehicle.types';
import { VehicleStatusBadge } from '@/features/owner-portal/dashboard/components/VehicleStatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/utils/cn';

export interface VehicleDetailsPanelProps {
  vehicle: Vehicle;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  onSubmitDraft: (vehicle: Vehicle) => void;
  submittingDraft?: boolean;
}

export function VehicleDetailsPanel({
  vehicle,
  onEdit,
  onDelete,
  onSubmitDraft,
  submittingDraft = false,
}: VehicleDetailsPanelProps) {
  const eligibility = getChargingEligibility(vehicle.verificationStatus);

  return (
    <section
      aria-label="Selected vehicle details"
      className="rounded-lg border border-border bg-surface p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-label uppercase tracking-wider text-muted-foreground">
              Vehicle Details
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              Demo Workflow
            </Badge>
          </div>
          <h2 className="mt-1.5 text-lg font-semibold text-foreground">
            {vehicle.manufacturer} {vehicle.model}
          </h2>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            {vehicle.registrationNumber}
          </p>
        </div>

        <VehicleStatusBadge status={vehicle.verificationStatus} />
      </div>

      {/* Charging Eligibility Banner (Demo Workflow Logic) */}
      <div
        className={cn(
          'mt-4 rounded-md border p-3.5 text-xs',
          eligibility.tone === 'eligible'
            ? 'border-success-border bg-success-subtle/60'
            : eligibility.tone === 'ineligible'
              ? 'border-destructive-border bg-destructive-subtle/60'
              : 'border-warning-border bg-warning-subtle/60',
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-semibold text-foreground">
            {eligibility.tone === 'eligible' ? (
              <CheckCircle2
                className="size-4 text-success"
                aria-hidden="true"
              />
            ) : eligibility.tone === 'ineligible' ? (
              <ShieldAlert
                className="size-4 text-destructive"
                aria-hidden="true"
              />
            ) : (
              <Clock className="size-4 text-warning" aria-hidden="true" />
            )}
            <span>Charging Eligibility: {eligibility.label}</span>
          </span>
        </div>
        <p className="mt-1 leading-relaxed text-secondary-foreground">
          {eligibility.explanation}
        </p>
      </div>

      <Separator className="my-4" />

      {/* Basic Information */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Basic Information
        </h3>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <div>
            <dt className="text-muted-foreground">Manufacturer</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {vehicle.manufacturer}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Model</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {vehicle.model}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Registration Number</dt>
            <dd className="mt-0.5 font-mono font-medium text-foreground">
              {vehicle.registrationNumber}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Vehicle Type</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {vehicle.vehicleType}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Year of Manufacture</dt>
            <dd className="text-metric mt-0.5 font-medium text-foreground">
              {vehicle.yearOfManufacture}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Ownership</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {vehicle.ownership.ownerName} ({vehicle.ownership.ownershipType})
            </dd>
          </div>
        </dl>
      </div>

      <Separator className="my-4" />

      {/* Technical Specifications */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Technical Specifications
        </h3>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <div>
            <dt className="text-muted-foreground">Battery Capacity</dt>
            <dd className="text-metric mt-0.5 font-medium text-foreground">
              {vehicle.technicalSpecs.batteryCapacityKwh} kWh
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Connector Type</dt>
            <dd className="mt-0.5 font-mono font-medium text-foreground">
              {vehicle.technicalSpecs.connectorType}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Max Charging Power</dt>
            <dd className="text-metric mt-0.5 font-medium text-foreground">
              {vehicle.technicalSpecs.maxChargingPowerKw} kW
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Battery Health</dt>
            <dd className="text-metric mt-0.5 font-medium text-foreground">
              {vehicle.technicalSpecs.batteryHealthPercent !== undefined
                ? `${vehicle.technicalSpecs.batteryHealthPercent}%`
                : 'Not specified'}
            </dd>
          </div>
        </dl>
        {vehicle.technicalSpecs.additionalDetails ? (
          <p className="rounded-sm border border-border bg-background px-3 py-2 text-xs text-secondary-foreground">
            {vehicle.technicalSpecs.additionalDetails}
          </p>
        ) : null}
      </div>

      <Separator className="my-4" />

      {/* Registration & Documents */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Registration &amp; Documents
        </h3>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <div>
            <dt className="text-muted-foreground">Submission Date</dt>
            <dd className="text-metric mt-0.5 font-medium text-foreground">
              {vehicle.registrationDateIso ?? 'Not yet submitted'}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Document Status</dt>
            <dd className="mt-0.5 inline-flex items-center gap-1 font-medium text-foreground">
              <FileCheck2 className="size-3.5 text-primary" aria-hidden="true" />
              <span>
                {vehicle.documentsCount > 0
                  ? `${vehicle.documentsCount} selected (Demo)`
                  : 'None attached'}
              </span>
            </dd>
          </div>
        </dl>
        {vehicle.reviewNote ? (
          <p className="text-xs text-muted-foreground">{vehicle.reviewNote}</p>
        ) : null}
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        {vehicle.verificationStatus === 'draft' ? (
          <Button
            size="sm"
            onClick={() => onSubmitDraft(vehicle)}
            loading={submittingDraft}
          >
            <Send className="size-3.5" aria-hidden="true" />
            <span>Submit for Verification</span>
          </Button>
        ) : null}

        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(vehicle)}
        >
          <Edit3 className="size-3.5" aria-hidden="true" />
          <span>Edit Vehicle</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(vehicle)}
          className="text-destructive hover:bg-destructive-subtle hover:text-destructive"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          <span>Remove</span>
        </Button>
      </div>
    </section>
  );
}

