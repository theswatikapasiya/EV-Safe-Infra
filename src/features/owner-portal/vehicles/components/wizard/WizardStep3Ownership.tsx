import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, FileText, Info, Trash2, Upload } from 'lucide-react';

import {
  MAX_DOCUMENT_COUNT,
  OWNERSHIP_TYPES,
} from '@/features/owner-portal/vehicles/data/vehicleCatalog';
import {
  step3OwnershipSchema,
  validateDocumentSelection,
  type Step3OwnershipValues,
} from '@/features/owner-portal/vehicles/schemas/vehicle.schema';
import type { VehicleDocument } from '@/features/owner-portal/vehicles/types/vehicle.types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const SELECT_CLASSES =
  'flex h-9 w-full rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-foreground shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring/30';

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface WizardStep3Props {
  defaultValues: Step3OwnershipValues;
  documents: VehicleDocument[];
  onDocumentsChange: (docs: VehicleDocument[]) => void;
  onBack: (values: Step3OwnershipValues) => void;
  onNext: (values: Step3OwnershipValues) => void;
}

export function WizardStep3Ownership({
  defaultValues,
  documents,
  onDocumentsChange,
  onBack,
  onNext,
}: WizardStep3Props) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [docError, setDocError] = React.useState<string | null>(null);

  const {
    register,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<Step3OwnershipValues>({
    resolver: zodResolver(step3OwnershipSchema),
    mode: 'onTouched',
    defaultValues,
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) {
      return;
    }

    setDocError(null);
    const nextDocs = [...documents];

    for (const file of Array.from(fileList)) {
      const validationError = validateDocumentSelection(file, nextDocs.length);
      if (validationError) {
        setDocError(validationError);
        break;
      }

      nextDocs.push({
        id: `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
        status: 'selected_demo_only',
      });
    }

    onDocumentsChange(nextDocs);
    event.target.value = '';
  };

  const handleRemoveDoc = (id: string) => {
    setDocError(null);
    onDocumentsChange(documents.filter((doc) => doc.id !== id));
  };

  const submitStep = (values: Step3OwnershipValues) => {
    if (documents.length === 0) {
      setDocError(
        'Please select at least 1 ownership or registration document (PDF, JPG, JPEG, or PNG).',
      );
      return;
    }
    setDocError(null);
    onNext(values);
  };

  return (
    <form onSubmit={handleSubmit(submitStep)} noValidate className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Ownership verification
        </h2>
        <p className="mt-1 text-secondary text-muted-foreground">
          Provide the requested information to support vehicle ownership review.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="wiz-owner-name" required>
            Owner Name
          </Label>
          <Input
            id="wiz-owner-name"
            placeholder="Full name as on ownership record"
            invalid={Boolean(errors.ownerName)}
            {...register('ownerName')}
          />
          {errors.ownerName ? (
            <p className="text-xs text-destructive">
              {errors.ownerName.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="wiz-ownership-type" required>
            Ownership Type
          </Label>
          <select
            id="wiz-ownership-type"
            className={SELECT_CLASSES}
            {...register('ownershipType')}
          >
            {OWNERSHIP_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.ownershipType ? (
            <p className="text-xs text-destructive">
              {errors.ownershipType.message}
            </p>
          ) : null}
        </div>
      </div>

      {/* Document Selection Area */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="wiz-doc-upload" required>
            Supporting Ownership Documents
          </Label>
          <span className="font-mono text-[11px] text-muted-foreground">
            {documents.length} / {MAX_DOCUMENT_COUNT} selected
          </span>
        </div>

        <div className="rounded-lg border border-dashed border-border-strong bg-background p-5 text-center">
          <input
            ref={fileInputRef}
            id="wiz-doc-upload"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            multiple
            onChange={handleFileChange}
            className="sr-only"
          />

          <div className="mx-auto mb-2.5 flex size-9 items-center justify-center rounded-md border border-border bg-surface text-primary">
            <Upload className="size-4" aria-hidden="true" />
          </div>
          <p className="text-xs font-medium text-foreground">
            Select registration certificate or lease authorization
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Accepted formats: PDF, JPG, JPEG, PNG · Max 5 MB per file · Up to{' '}
            {MAX_DOCUMENT_COUNT} files
          </p>

          <div className="mt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={documents.length >= MAX_DOCUMENT_COUNT}
              onClick={() => fileInputRef.current?.click()}
            >
              Select Files
            </Button>
          </div>
        </div>

        {docError ? (
          <p className="text-xs text-destructive">{docError}</p>
        ) : null}

        {/* Selected File List */}
        {documents.length > 0 ? (
          <ul className="divide-y divide-border rounded-md border border-border bg-surface">
            {documents.map((doc) => (
              <li
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {doc.name}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {formatFileSize(doc.sizeBytes)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px]">
                    Selected (Demo Only)
                  </Badge>
                  <button
                    type="button"
                    onClick={() => handleRemoveDoc(doc.id)}
                    aria-label={`Remove ${doc.name}`}
                    className="cursor-pointer rounded-sm p-1 text-muted-foreground transition-colors hover:bg-destructive-subtle hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex items-start gap-2 rounded-md border border-border bg-muted/45 p-3 text-xs text-secondary-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
          <p>
            <strong>Frontend Demo Only:</strong> Selected files are validated
            locally in memory for this preview. Files are not uploaded to any
            server and are not stored in browser storage.
          </p>
        </div>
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
          <span>Review &amp; Submit</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}

