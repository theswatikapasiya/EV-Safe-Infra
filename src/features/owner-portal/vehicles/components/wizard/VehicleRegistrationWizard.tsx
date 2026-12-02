import * as React from 'react';
import { Link } from 'react-router-dom';
import { Car, Check, CheckCircle2, LayoutDashboard } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { DEMO_OWNER_IDENTITY } from '@/features/owner-portal/config/navigation';
import { VehicleStatusBadge } from '@/features/owner-portal/dashboard/components/VehicleStatusBadge';
import { WizardStep1VehicleInfo } from '@/features/owner-portal/vehicles/components/wizard/WizardStep1VehicleInfo';
import { WizardStep2TechnicalSpecs } from '@/features/owner-portal/vehicles/components/wizard/WizardStep2TechnicalSpecs';
import { WizardStep3Ownership } from '@/features/owner-portal/vehicles/components/wizard/WizardStep3Ownership';
import { WizardStep4Review } from '@/features/owner-portal/vehicles/components/wizard/WizardStep4Review';
import {
  useCreateVehicleDraft,
  useSubmitVehicleForVerification,
} from '@/features/owner-portal/vehicles/hooks/useVehicles';
import type {
  Step1VehicleInfoValues,
  Step2TechnicalSpecsValues,
  Step3OwnershipValues,
} from '@/features/owner-portal/vehicles/schemas/vehicle.schema';
import type {
  Vehicle,
  VehicleDocument,
  VehicleRegistration,
} from '@/features/owner-portal/vehicles/types/vehicle.types';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

const WIZARD_STEPS = [
  { number: 1, title: 'Vehicle Info' },
  { number: 2, title: 'Technical Specs' },
  { number: 3, title: 'Ownership & Docs' },
  { number: 4, title: 'Review & Submit' },
] as const;

export function VehicleRegistrationWizard() {
  const [step, setStep] = React.useState<1 | 2 | 3 | 4>(1);
  const [submittedVehicle, setSubmittedVehicle] =
    React.useState<Vehicle | null>(null);

  const [step1Data, setStep1Data] = React.useState<Step1VehicleInfoValues>({
    manufacturer: '',
    model: '',
    customModel: '',
    registrationNumber: '',
    vehicleType: 'Electric SUV',
    yearOfManufacture: new Date().getFullYear(),
  });

  const [step2Data, setStep2Data] = React.useState<Step2TechnicalSpecsValues>({
    batteryCapacityKwh: 45,
    connectorType: 'CCS2',
    maxChargingPowerKw: 50,
    batteryHealthPercent: undefined,
    additionalDetails: '',
  });

  const [step3Data, setStep3Data] = React.useState<Step3OwnershipValues>({
    ownerName: DEMO_OWNER_IDENTITY.name,
    ownershipType: 'Self-owned',
  });

  const [documents, setDocuments] = React.useState<VehicleDocument[]>([]);

  const createDraftMutation = useCreateVehicleDraft();
  const submitMutation = useSubmitVehicleForVerification();

  const resolvedModel =
    step1Data.manufacturer === 'Other' || step1Data.model === 'Other'
      ? step1Data.customModel.trim()
      : step1Data.model;

  const buildPayload = (): VehicleRegistration => ({
    manufacturer: step1Data.manufacturer,
    model: resolvedModel,
    registrationNumber: step1Data.registrationNumber,
    vehicleType: step1Data.vehicleType,
    yearOfManufacture: step1Data.yearOfManufacture,
    technicalSpecs: {
      batteryCapacityKwh: step2Data.batteryCapacityKwh,
      connectorType: step2Data.connectorType,
      maxChargingPowerKw: step2Data.maxChargingPowerKw,
      batteryHealthPercent:
        step2Data.batteryHealthPercent !== undefined &&
        !Number.isNaN(step2Data.batteryHealthPercent)
          ? step2Data.batteryHealthPercent
          : undefined,
      additionalDetails: step2Data.additionalDetails,
    },
    ownership: {
      ownerName: step3Data.ownerName,
      ownershipType: step3Data.ownershipType,
    },
    documentsCount: documents.length,
  });

  const handleSaveDraft = async () => {
    const created = await createDraftMutation.mutateAsync(buildPayload());
    setSubmittedVehicle(created);
  };

  const handleSubmitVerification = async () => {
    const created = await submitMutation.mutateAsync(buildPayload());
    setSubmittedVehicle(created);
  };

  if (submittedVehicle) {
    return (
      <div className="rounded-lg border border-border bg-surface p-6 text-center shadow-xs sm:p-8">
        <div className="mx-auto flex size-11 items-center justify-center rounded-full border border-success-border bg-success-subtle text-success">
          <CheckCircle2 className="size-5" aria-hidden="true" />
        </div>

        <h2 className="mt-4 text-xl font-semibold text-foreground">
          {submittedVehicle.verificationStatus === 'draft'
            ? 'Vehicle Draft Saved (Demo)'
            : 'Vehicle Submitted for Verification (Demo)'}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-secondary-foreground">
          {submittedVehicle.manufacturer} {submittedVehicle.model} (
          <span className="font-mono">{submittedVehicle.registrationNumber}</span>
          ) has been recorded in the local demo workflow. No external
          verification request was sent.
        </p>

        <div className="mt-4 flex justify-center">
          <VehicleStatusBadge status={submittedVehicle.verificationStatus} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="sm">
            <Link to={ROUTES.app.vehicles}>
              <Car className="size-3.5" aria-hidden="true" />
              <span>View My Vehicles</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to={ROUTES.app.dashboard}>
              <LayoutDashboard className="size-3.5" aria-hidden="true" />
              <span>Go to Dashboard</span>
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const progressPercent = (step / 4) * 100;

  return (
    <div className="space-y-6">
      {/* Step & Progress Header */}
      <div className="rounded-lg border border-border bg-surface p-4 shadow-xs sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2 text-xs">
          <span className="font-mono font-medium text-primary">
            STEP {step} OF 4
          </span>
          <span className="text-muted-foreground">
            {progressPercent}% complete
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-primary transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {WIZARD_STEPS.map((item) => {
            const isCompleted = item.number < step;
            const isCurrent = item.number === step;

            return (
              <li
                key={item.number}
                className={cn(
                  'flex items-center gap-2 rounded-md border px-2.5 py-2 text-xs',
                  isCurrent
                    ? 'border-primary bg-accent-subtle/60 font-semibold text-foreground'
                    : isCompleted
                      ? 'border-border bg-background text-foreground'
                      : 'border-transparent bg-muted/40 text-muted-foreground',
                )}
              >
                <span
                  className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                    isCompleted
                      ? 'bg-primary text-primary-foreground'
                      : isCurrent
                        ? 'border border-primary text-primary'
                        : 'border border-border text-muted-foreground',
                  )}
                >
                  {isCompleted ? (
                    <Check className="size-3" aria-hidden="true" />
                  ) : (
                    item.number
                  )}
                </span>
                <span className="truncate">{item.title}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Active Step Form Container */}
      <div className="rounded-lg border border-border bg-surface p-5 shadow-xs sm:p-6">
        {step === 1 ? (
          <WizardStep1VehicleInfo
            defaultValues={step1Data}
            onNext={(values) => {
              setStep1Data(values);
              setStep(2);
            }}
          />
        ) : null}

        {step === 2 ? (
          <WizardStep2TechnicalSpecs
            defaultValues={step2Data}
            onBack={(values) => {
              setStep2Data(values);
              setStep(1);
            }}
            onNext={(values) => {
              setStep2Data(values);
              setStep(3);
            }}
          />
        ) : null}

        {step === 3 ? (
          <WizardStep3Ownership
            defaultValues={step3Data}
            documents={documents}
            onDocumentsChange={setDocuments}
            onBack={(values) => {
              setStep3Data(values);
              setStep(2);
            }}
            onNext={(values) => {
              setStep3Data(values);
              setStep(4);
            }}
          />
        ) : null}

        {step === 4 ? (
          <WizardStep4Review
            step1={step1Data}
            step2={step2Data}
            step3={step3Data}
            documents={documents}
            resolvedModel={resolvedModel}
            isSubmitting={
              createDraftMutation.isPending || submitMutation.isPending
            }
            onJumpToStep={(target) => setStep(target)}
            onBack={() => setStep(3)}
            onSaveDraft={handleSaveDraft}
            onSubmitVerification={handleSubmitVerification}
          />
        ) : null}
      </div>
    </div>
  );
}

