import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';

import { CONNECTOR_TYPES } from '@/features/owner-portal/vehicles/data/vehicleCatalog';
import {
  step2TechnicalSpecsSchema,
  type Step2TechnicalSpecsValues,
} from '@/features/owner-portal/vehicles/schemas/vehicle.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const SELECT_CLASSES =
  'flex h-9 w-full rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring/30';

export interface WizardStep2Props {
  defaultValues: Step2TechnicalSpecsValues;
  onBack: (values: Step2TechnicalSpecsValues) => void;
  onNext: (values: Step2TechnicalSpecsValues) => void;
}

export function WizardStep2TechnicalSpecs({
  defaultValues,
  onBack,
  onNext,
}: WizardStep2Props) {
  const {
    register,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<Step2TechnicalSpecsValues>({
    resolver: zodResolver(step2TechnicalSpecsSchema),
    mode: 'onTouched',
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Vehicle technical details
        </h2>
        <p className="mt-1 text-secondary text-muted-foreground">
          Provide battery and charging port specifications for compatibility
          reference.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="wiz-battery" required>
            Battery Capacity (kWh)
          </Label>
          <Input
            id="wiz-battery"
            type="number"
            step="0.1"
            placeholder="e.g., 45"
            invalid={Boolean(errors.batteryCapacityKwh)}
            {...register('batteryCapacityKwh', {
              setValueAs: (val: string) =>
                val === '' ? Number.NaN : Number(val),
            })}
          />
          {errors.batteryCapacityKwh ? (
            <p className="text-xs text-destructive">
              {errors.batteryCapacityKwh.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="wiz-connector" required>
            Connector Type
          </Label>
          <select
            id="wiz-connector"
            className={SELECT_CLASSES}
            {...register('connectorType')}
          >
            {CONNECTOR_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.value} — {item.note}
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
          <Label htmlFor="wiz-power" required>
            Maximum Charging Power (kW)
          </Label>
          <Input
            id="wiz-power"
            type="number"
            step="0.5"
            placeholder="e.g., 50"
            invalid={Boolean(errors.maxChargingPowerKw)}
            {...register('maxChargingPowerKw', {
              setValueAs: (val: string) =>
                val === '' ? Number.NaN : Number(val),
            })}
          />
          {errors.maxChargingPowerKw ? (
            <p className="text-xs text-destructive">
              {errors.maxChargingPowerKw.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="wiz-health">Battery Health (% — Optional)</Label>
          <Input
            id="wiz-health"
            type="number"
            min={1}
            max={100}
            placeholder="Leave blank if unknown"
            invalid={Boolean(errors.batteryHealthPercent)}
            {...register('batteryHealthPercent', {
              setValueAs: (val: string) =>
                val === '' ? undefined : Number(val),
            })}
          />
          {errors.batteryHealthPercent ? (
            <p className="text-xs text-destructive">
              {errors.batteryHealthPercent.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="wiz-details">
            Additional Specifications (Optional)
          </Label>
          <Input
            id="wiz-details"
            placeholder="Optional trim, onboard AC charger rating, or notes..."
            invalid={Boolean(errors.additionalDetails)}
            {...register('additionalDetails')}
          />
          {errors.additionalDetails ? (
            <p className="text-xs text-destructive">
              {errors.additionalDetails.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-md border border-border bg-muted/45 p-3 text-xs text-secondary-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          Actual charging speed and connector compatibility depend on both your
          vehicle’s onboard limits and the assigned charging station hardware.
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => onBack(getValues())}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back</span>
        </Button>

        <Button type="submit">
          <span>Continue</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}

