import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, Edit2, Save, Send } from 'lucide-react';

import {
  step4ReviewSchema,
  type Step1VehicleInfoValues,
  type Step2TechnicalSpecsValues,
  type Step3OwnershipValues,
  type Step4ReviewValues,
} from '@/features/owner-portal/vehicles/schemas/vehicle.schema';
import type { VehicleDocument } from '@/features/owner-portal/vehicles/types/vehicle.types';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export interface WizardStep4Props {
  step1: Step1VehicleInfoValues;
  step2: Step2TechnicalSpecsValues;
  step3: Step3OwnershipValues;
  documents: VehicleDocument[];
  resolvedModel: string;
  isSubmitting: boolean;
  onJumpToStep: (step: 1 | 2 | 3) => void;
  onBack: () => void;
  onSaveDraft: () => Promise<void>;
  onSubmitVerification: () => Promise<void>;
}

export function WizardStep4Review({
  step1,
  step2,
  step3,
  documents,
  resolvedModel,
  isSubmitting,
  onJumpToStep,
  onBack,
  onSaveDraft,
  onSubmitVerification,
}: WizardStep4Props) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Step4ReviewValues>({
    resolver: zodResolver(step4ReviewSchema),
    defaultValues: {
      confirmAccuracy: false,
    },
  });

  return (
    <form
      onSubmit={handleSubmit(() => void onSubmitVerification())}
      noValidate
      className="space-y-5"
    >
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Review your vehicle information
        </h2>
        <p className="mt-1 text-secondary text-muted-foreground">
          Verify all entered details before saving a draft or submitting for
          demo application review.
        </p>
      </div>

      <div className="space-y-4">
        {/* Section 1: Vehicle Info */}
        <div className="rounded-md border border-border bg-background p-4">
          <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              1. Vehicle Information
            </h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => onJumpToStep(1)}
            >
              <Edit2 className="size-3" aria-hidden="true" />
              <span>Edit</span>
            </Button>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Manufacturer</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {step1.manufacturer}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Model</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {resolvedModel}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Registration</dt>
              <dd className="mt-0.5 font-mono font-medium uppercase text-foreground">
                {step1.registrationNumber}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Vehicle Type</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {step1.vehicleType}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Year</dt>
              <dd className="text-metric mt-0.5 font-medium text-foreground">
                {step1.yearOfManufacture}
              </dd>
            </div>
          </dl>
        </div>

        {/* Section 2: Technical Specs */}
        <div className="rounded-md border border-border bg-background p-4">
          <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              2. Technical Specifications
            </h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => onJumpToStep(2)}
            >
              <Edit2 className="size-3" aria-hidden="true" />
              <span>Edit</span>
            </Button>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div>
              <dt className="text-muted-foreground">Battery Capacity</dt>
              <dd className="text-metric mt-0.5 font-medium text-foreground">
                {step2.batteryCapacityKwh} kWh
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Connector</dt>
              <dd className="mt-0.5 font-mono font-medium text-foreground">
                {step2.connectorType}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Max Power</dt>
              <dd className="text-metric mt-0.5 font-medium text-foreground">
                {step2.maxChargingPowerKw} kW
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Battery Health</dt>
              <dd className="text-metric mt-0.5 font-medium text-foreground">
                {step2.batteryHealthPercent !== undefined
                  ? `${step2.batteryHealthPercent}%`
                  : 'Not specified'}
              </dd>
            </div>
          </dl>
          {step2.additionalDetails ? (
            <p className="mt-2.5 text-xs text-secondary-foreground">
              Notes: {step2.additionalDetails}
            </p>
          ) : null}
        </div>

        {/* Section 3: Ownership & Documents */}
        <div className="rounded-md border border-border bg-background p-4">
          <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              3. Ownership &amp; Documents
            </h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => onJumpToStep(3)}
            >
              <Edit2 className="size-3" aria-hidden="true" />
              <span>Edit</span>
            </Button>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-muted-foreground">Owner Name</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {step3.ownerName}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Ownership Type</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {step3.ownershipType}
              </dd>
            </div>
          </dl>
          <div className="mt-3 border-t border-border pt-2.5 text-xs">
            <p className="text-muted-foreground">
              Selected Documents ({documents.length} · Demo Only):
            </p>
            <ul className="mt-1 space-y-1">
              {documents.map((doc) => (
                <li
                  key={doc.id}
                  className="flex items-center gap-1.5 font-mono text-[11px] text-foreground"
                >
                  <CheckCircle2
                    className="size-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{doc.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Confirmation Checkbox */}
      <div className="space-y-1.5 rounded-md border border-border bg-muted/40 p-4">
        <div className="flex items-start gap-2.5">
          <Controller
            name="confirmAccuracy"
            control={control}
            render={({ field }) => (
              <Checkbox
                id="wiz-confirm-accuracy"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                invalid={Boolean(errors.confirmAccuracy)}
                disabled={isSubmitting}
                className="mt-0.5"
              />
            )}
          />
          <Label
            htmlFor="wiz-confirm-accuracy"
            className="cursor-pointer font-normal leading-relaxed text-foreground"
          >
            I confirm that the information provided is accurate to the best of
            my knowledge.
          </Label>
        </div>
        {errors.confirmAccuracy ? (
          <p className="text-xs text-destructive">
            {errors.confirmAccuracy.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isSubmitting}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Back</span>
        </Button>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={() => void onSaveDraft()}
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            <Save className="size-4" aria-hidden="true" />
            <span>Save as Draft</span>
          </Button>
          <Button
            type="submit"
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            <Send className="size-4" aria-hidden="true" />
            <span>Submit for Verification</span>
          </Button>
        </div>
      </div>
    </form>
  );
}

