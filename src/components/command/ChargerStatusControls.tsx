import * as React from 'react';

import type {
  BackendChargerStatus,
  OperatorChargerRecord,
} from '@/services/mappers/commandMappers';
import { ConfirmActionDialog } from '@/components/common/ConfirmActionDialog';
import { Button } from '@/components/ui/button';

export interface ChargerStatusControlsProps {
  charger: OperatorChargerRecord;
  isPending: boolean;
  onChangeStatus: (
    chargerId: string,
    targetStatus: BackendChargerStatus,
  ) => Promise<void>;
}

const ACTION_COPY: Record<
  Exclude<BackendChargerStatus, 'OCCUPIED'>,
  { label: string; title: string; description: string; tone: 'default' | 'destructive' }
> = {
  AVAILABLE: {
    label: 'Restore Available',
    title: 'Restore charger availability?',
    description:
      'This marks the charger AVAILABLE for verified EV Owners on the station.',
    tone: 'default',
  },
  OFFLINE: {
    label: 'Mark Unavailable',
    title: 'Mark charger unavailable (OFFLINE)?',
    description:
      'Drivers will not be able to start new sessions on this charger while offline.',
    tone: 'destructive',
  },
  MAINTENANCE: {
    label: 'Set Maintenance',
    title: 'Place charger under maintenance?',
    description:
      'The charger will be placed in MAINTENANCE mode and recorded in operational audit logs.',
    tone: 'default',
  },
};

export function ChargerStatusControls({
  charger,
  isPending,
  onChangeStatus,
}: ChargerStatusControlsProps) {
  const [pendingTarget, setPendingTarget] = React.useState<Exclude<
    BackendChargerStatus,
    'OCCUPIED'
  > | null>(null);

  const hasActiveSession = Boolean(charger.currentSessionId);

  const candidateActions: Exclude<BackendChargerStatus, 'OCCUPIED'>[] = [];
  if (charger.status !== 'AVAILABLE') {
    candidateActions.push('AVAILABLE');
  }
  if (charger.status !== 'MAINTENANCE') {
    candidateActions.push('MAINTENANCE');
  }
  if (charger.status !== 'OFFLINE') {
    candidateActions.push('OFFLINE');
  }

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {candidateActions.map((target) => (
          <Button
            key={target}
            type="button"
            variant={target === 'OFFLINE' ? 'outline' : 'secondary'}
            size="sm"
            disabled={isPending || hasActiveSession}
            title={
              hasActiveSession
                ? 'Cannot modify status while an active charging session holds this bay'
                : undefined
            }
            onClick={() => setPendingTarget(target)}
          >
            {charger.status === 'MAINTENANCE' && target === 'AVAILABLE'
              ? 'Restore from Maintenance'
              : ACTION_COPY[target].label}
          </Button>
        ))}
      </div>

      {pendingTarget ? (
        <ConfirmActionDialog
          open={Boolean(pendingTarget)}
          onOpenChange={(open) => {
            if (!open) setPendingTarget(null);
          }}
          title={`${ACTION_COPY[pendingTarget].title} (${charger.id})`}
          description={ACTION_COPY[pendingTarget].description}
          confirmLabel={ACTION_COPY[pendingTarget].label}
          tone={ACTION_COPY[pendingTarget].tone}
          isPending={isPending}
          onConfirm={async () => {
            const target = pendingTarget;
            setPendingTarget(null);
            await onChangeStatus(charger.id, target);
          }}
        />
      ) : null}
    </>
  );
}
