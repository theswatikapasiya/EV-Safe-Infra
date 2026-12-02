import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react';

import {
  EV_MANUFACTURERS,
  MANUFACTURER_MODELS,
  VEHICLE_TYPES,
  type EvManufacturer,
} from '@/features/owner-portal/vehicles/data/vehicleCatalog';
import {
  MAX_VEHICLE_YEAR,
  MIN_VEHICLE_YEAR,
  step1VehicleInfoSchema,
  type Step1VehicleInfoValues,
} from '@/features/owner-portal/vehicles/schemas/vehicle.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const SELECT_CLASSES =
  'flex h-9 w-full rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring/30';

export interface WizardStep1Props {
  defaultValues: Step1VehicleInfoValues;
  onNext: (values: Step1VehicleInfoValues) => void;
}

export function WizardStep1VehicleInfo({
  defaultValues,
  onNext,
}: WizardStep1Props) {
  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<Step1VehicleInfoValues>({
    resolver: zodResolver(step1VehicleInfoSchema),
    mode: 'onTouched',
    defaultValues,
  });

  const selectedManufacturer = watch('manufacturer');
  const selectedModel = watch('model');

  const availableModels = React.useMemo(() => {
    if (
      selectedManufacturer &&
      selectedManufacturer in MANUFACTURER_MODELS
    ) {
      return MANUFACTURER_MODELS[selectedManufacturer as EvManufacturer];
    }
    return [];
  }, [selectedManufacturer]);

  const showCustomModelInput =
    selectedManufacturer === 'Other' || selectedModel === 'Other';

  const handleManufacturerChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const nextBrand = event.target.value;
    setValue('manufacturer', nextBrand, { shouldValidate: true });
    if (nextBrand === 'Other') {
      setValue('model', 'Other', { shouldValidate: false });
    } else {
      setValue('model', '', { shouldValidate: false });
    }
    setValue('customModel', '', { shouldValidate: false });
  };

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Tell us about your vehicle
        </h2>
        <p className="mt-1 text-secondary text-muted-foreground">
          Enter the core identity details for your electric vehicle.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Manufacturer */}
        <div className="space-y-1.5">
          <Label htmlFor="wiz-manufacturer" required>
            Manufacturer
          </Label>
          <select
            id="wiz-manufacturer"
            className={SELECT_CLASSES}
            value={selectedManufacturer}
            onChange={handleManufacturerChange}
          >
            <option value="">Select manufacturer...</option>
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

        {/* Dependent Model Selection */}
        <div className="space-y-1.5">
          <Label htmlFor="wiz-model" required>
            Model
          </Label>
          {selectedManufacturer === 'Other' ? (
            <Input
              id="wiz-model"
              placeholder="Enter vehicle model name"
              invalid={Boolean(errors.customModel)}
              {...register('customModel')}
            />
          ) : (
            <select
              id="wiz-model"
              disabled={!selectedManufacturer}
              className={SELECT_CLASSES}
              {...register('model')}
            >
              <option value="">
                {selectedManufacturer
                  ? 'Select model...'
                  : 'Select manufacturer first'}
              </option>
              {availableModels.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          )}
          {errors.model ? (
            <p className="text-xs text-destructive">{errors.model.message}</p>
          ) : null}
          {selectedManufacturer === 'Other' && errors.customModel ? (
            <p className="text-xs text-destructive">
              {errors.customModel.message}
            </p>
          ) : null}
        </div>

        {/* Custom model input when user selects "Other" under a named manufacturer */}
        {showCustomModelInput && selectedManufacturer !== 'Other' ? (
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="wiz-custom-model" required>
              Specify Model Name
            </Label>
            <Input
              id="wiz-custom-model"
              placeholder="Enter exact EV model name"
              invalid={Boolean(errors.customModel)}
              {...register('customModel')}
            />
            {errors.customModel ? (
              <p className="text-xs text-destructive">
                {errors.customModel.message}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Registration Number */}
        <div className="space-y-1.5">
          <Label htmlFor="wiz-reg-number" required>
            Registration Number
          </Label>
          <Input
            id="wiz-reg-number"
            placeholder="e.g., MH 12 AB 1234"
            className="font-mono uppercase"
            invalid={Boolean(errors.registrationNumber)}
            {...register('registrationNumber')}
          />
          {errors.registrationNumber ? (
            <p className="text-xs text-destructive">
              {errors.registrationNumber.message}
            </p>
          ) : (
            <p className="text-caption">
              Format checked locally only (not verified against RTO/VAHAN).
            </p>
          )}
        </div>

        {/* Vehicle Type */}
        <div className="space-y-1.5">
          <Label htmlFor="wiz-vehicle-type" required>
            Vehicle Type
          </Label>
          <select
            id="wiz-vehicle-type"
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

        {/* Year of Manufacture */}
        <div className="space-y-1.5">
          <Label htmlFor="wiz-year" required>
            Year of Manufacture
          </Label>
          <Input
            id="wiz-year"
            type="number"
            min={MIN_VEHICLE_YEAR}
            max={MAX_VEHICLE_YEAR}
            placeholder="2025"
            invalid={Boolean(errors.yearOfManufacture)}
            {...register('yearOfManufacture', {
              setValueAs: (val: string) =>
                val === '' ? Number.NaN : Number(val),
            })}
          />
          {errors.yearOfManufacture ? (
            <p className="text-xs text-destructive">
              {errors.yearOfManufacture.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex justify-end border-t border-border pt-4">
        <Button type="submit">
          <span>Continue</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}

