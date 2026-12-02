import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle } from 'lucide-react';

import {
  CONNECTOR_TYPES,
  EV_MANUFACTURERS,
  OWNERSHIP_TYPES,
  VEHICLE_TYPES,
} from '@/features/owner-portal/vehicles/data/vehicleCatalog';
import {
  editVehicleSchema,
  type EditVehicleFormValues,
} from '@/features/owner-portal/vehicles/schemas/vehicle.schema';
import type {
  Vehicle,
  VehicleEditInput,
} from '@/features/owner-portal/vehicles/types/vehicle.types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const SELECT_CLASSES =
  'flex h-9 w-full rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring/30 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60';

const parseRequiredNumber = (value: string) =>
  value === '' ? Number.NaN : Number(value);

const parseOptionalNumber = (value: string) =>
  value === '' ? undefined : Number(value);

export interface EditVehicleDialogProps {
  vehicle: Vehicle | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, input: VehicleEditInput) => Promise<void>;
}

export function EditVehicleDialog({
  vehicle,
  open,
  onOpenChange,
  onSave,
}: EditVehicleDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditVehicleFormValues>({
    resolver: zodResolver(editVehicleSchema),
    mode: 'onTouched',
  });

  React.useEffect(() => {
    if (vehicle && open) {
      reset({
        manufacturer: vehicle.manufacturer,
        model: vehicle.model,
        registrationNumber: vehicle.registrationNumber,
        vehicleType: vehicle.vehicleType,
        yearOfManufacture: vehicle.yearOfManufacture,
        batteryCapacityKwh: vehicle.technicalSpecs.batteryCapacityKwh,
        connectorType: vehicle.technicalSpecs.connectorType,
        maxChargingPowerKw: vehicle.technicalSpecs.maxChargingPowerKw,
        batteryHealthPercent: vehicle.technicalSpecs.batteryHealthPercent,
        additionalDetails: vehicle.technicalSpecs.additionalDetails ?? '',
        ownerName: vehicle.ownership.ownerName,
        ownershipType: vehicle.ownership.ownershipType,
      });
    }
  }, [vehicle, open, reset]);

  if (!vehicle) {
    return null;
  }

  const onSubmit = async (values: EditVehicleFormValues) => {
    await onSave(vehicle.id, {
      manufacturer: values.manufacturer,
      model: values.model,
      registrationNumber: values.registrationNumber,
      vehicleType: values.vehicleType,
      yearOfManufacture: values.yearOfManufacture,
      technicalSpecs: {
        batteryCapacityKwh: values.batteryCapacityKwh,
        connectorType: values.connectorType,
        maxChargingPowerKw: values.maxChargingPowerKw,
        batteryHealthPercent:
          values.batteryHealthPercent !== undefined &&
          !Number.isNaN(values.batteryHealthPercent)
            ? values.batteryHealthPercent
            : undefined,
        additionalDetails: values.additionalDetails,
      },
      ownership: {
        ownerName: values.ownerName,
        ownershipType: values.ownershipType,
      },
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Vehicle Details</DialogTitle>
          <DialogDescription>
            Update vehicle information or technical specifications for{' '}
            <span className="font-mono font-medium text-foreground">
              {vehicle.registrationNumber}
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        {vehicle.verificationStatus === 'verified' ? (
          <div className="mt-3 flex items-start gap-2.5 rounded-md border border-warning-border bg-warning-subtle/70 p-3 text-xs text-foreground">
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0 text-warning"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              This vehicle is currently <strong>Verified</strong>. Editing
              identity-critical details (manufacturer, model, registration,
              battery, connector, power, or ownership) will reset its demo status
              to <strong>Submitted</strong> for re-review.
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-manufacturer" required>
                Manufacturer
              </Label>
              <select
                id="edit-manufacturer"
                className={SELECT_CLASSES}
                {...register('manufacturer')}
              >
                {EV_MANUFACTURERS.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
              {errors.manufacturer ? (
                <p className="text-xs text-destructive">
                  {errors.manufacturer.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-model" required>
                Model
              </Label>
              <Input
                id="edit-model"
                invalid={Boolean(errors.model)}
                {...register('model')}
              />
              {errors.model ? (
                <p className="text-xs text-destructive">
                  {errors.model.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-reg" required>
                Registration Number
              </Label>
              <Input
                id="edit-reg"
                className="font-mono uppercase"
                invalid={Boolean(errors.registrationNumber)}
                {...register('registrationNumber')}
              />
              {errors.registrationNumber ? (
                <p className="text-xs text-destructive">
                  {errors.registrationNumber.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-type" required>
                Vehicle Type
              </Label>
              <select
                id="edit-type"
                className={SELECT_CLASSES}
                {...register('vehicleType')}
              >
                {VEHICLE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.vehicleType ? (
                <p className="text-xs text-destructive">
                  {errors.vehicleType.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-year" required>
                Year of Manufacture
              </Label>
              <Input
                id="edit-year"
                type="number"
                invalid={Boolean(errors.yearOfManufacture)}
                {...register('yearOfManufacture', {
                  setValueAs: parseRequiredNumber,
                })}
              />
              {errors.yearOfManufacture ? (
                <p className="text-xs text-destructive">
                  {errors.yearOfManufacture.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-connector" required>
                Connector Type
              </Label>
              <select
                id="edit-connector"
                className={SELECT_CLASSES}
                {...register('connectorType')}
              >
                {CONNECTOR_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.value}
                  </option>
                ))}
              </select>
              {errors.connectorType ? (
                <p className="text-xs text-destructive">
                  {errors.connectorType.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-battery" required>
                Battery Capacity (kWh)
              </Label>
              <Input
                id="edit-battery"
                type="number"
                step="0.1"
                invalid={Boolean(errors.batteryCapacityKwh)}
                {...register('batteryCapacityKwh', {
                  setValueAs: parseRequiredNumber,
                })}
              />
              {errors.batteryCapacityKwh ? (
                <p className="text-xs text-destructive">
                  {errors.batteryCapacityKwh.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-power" required>
                Max Charging Power (kW)
              </Label>
              <Input
                id="edit-power"
                type="number"
                step="0.5"
                invalid={Boolean(errors.maxChargingPowerKw)}
                {...register('maxChargingPowerKw', {
                  setValueAs: parseRequiredNumber,
                })}
              />
              {errors.maxChargingPowerKw ? (
                <p className="text-xs text-destructive">
                  {errors.maxChargingPowerKw.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-health">Battery Health (%)</Label>
              <Input
                id="edit-health"
                type="number"
                placeholder="Optional"
                invalid={Boolean(errors.batteryHealthPercent)}
                {...register('batteryHealthPercent', {
                  setValueAs: parseOptionalNumber,
                })}
              />
              {errors.batteryHealthPercent ? (
                <p className="text-xs text-destructive">
                  {errors.batteryHealthPercent.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-owner" required>
                Owner Name
              </Label>
              <Input
                id="edit-owner"
                invalid={Boolean(errors.ownerName)}
                {...register('ownerName')}
              />
              {errors.ownerName ? (
                <p className="text-xs text-destructive">
                  {errors.ownerName.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="edit-ownership-type" required>
                Ownership Type
              </Label>
              <select
                id="edit-ownership-type"
                className={SELECT_CLASSES}
                {...register('ownershipType')}
              >
                {OWNERSHIP_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="edit-notes">Additional Specifications</Label>
              <Input
                id="edit-notes"
                placeholder="Optional notes..."
                {...register('additionalDetails')}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={isSubmitting}>
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

