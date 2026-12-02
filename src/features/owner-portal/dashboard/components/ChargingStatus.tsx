import { Link } from 'react-router-dom';
import { Clock, MapPin, PlugZap, Zap } from 'lucide-react';

import { ROUTES } from '@/config/app';
import type { ActiveChargingSession } from '@/features/owner-portal/dashboard/types/dashboard.types';
import { formatEnergyKwh, formatInr } from '@/utils/format';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface ChargingStatusProps {
  activeSession: ActiveChargingSession | null;
}

export function ChargingStatus({ activeSession }: ChargingStatusProps) {
  if (!activeSession) {
    return (
      <section
        aria-label="Charging status"
        className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-5 shadow-xs"
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-label uppercase tracking-wider text-muted-foreground">
              Charging Status
            </span>
            <StatusBadge status="maintenance" label="Idle" />
          </div>

          <div className="mt-6 flex flex-col items-start gap-3">
            <div className="flex size-10 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
              <PlugZap className="size-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                No active charging session
              </h2>
              <p className="mt-1 text-secondary text-muted-foreground">
                Your vehicle is not currently charging.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-4">
          <Button asChild size="sm" className="w-full sm:w-auto">
            <Link to={ROUTES.app.stations}>
              <MapPin className="size-3.5" aria-hidden="true" />
              <span>Find a Charging Station</span>
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Active charging session"
      className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-5 shadow-xs"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-label uppercase tracking-wider text-muted-foreground">
              Charging Status
            </span>
            {activeSession.isSimulated && (
              <Badge variant="outline" className="font-mono text-[10px]">
                Simulated Telemetry
              </Badge>
            )}
          </div>
          <StatusBadge status="info" label={activeSession.status} />
        </div>

        <div className="mt-4">
          <h2 className="text-base font-semibold text-foreground">
            {activeSession.stationName}
          </h2>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            Charger: {activeSession.chargerIdentifier}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-md border border-border bg-background p-3">
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Zap className="size-3 text-primary" aria-hidden="true" />
              <span>Delivered</span>
            </div>
            <p className="text-metric mt-1 text-sm font-semibold text-foreground">
              {formatEnergyKwh(activeSession.energyDeliveredKwh)}
            </p>
          </div>

          <div className="rounded-md border border-border bg-background p-3">
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="size-3 text-primary" aria-hidden="true" />
              <span>Duration</span>
            </div>
            <p className="text-metric mt-1 text-sm font-semibold text-foreground">
              {activeSession.durationMinutes} min
            </p>
          </div>

          <div className="rounded-md border border-border bg-background p-3">
            <p className="text-[11px] text-muted-foreground">Est. Cost</p>
            <p className="text-metric mt-1 text-sm font-semibold text-foreground">
              {formatInr(activeSession.estimatedCostInr)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
        <span className="text-muted-foreground">
          Simulated charging state synced with backend.
        </span>
        <Link
          to={ROUTES.app.sessions}
          className="font-medium text-primary hover:underline"
        >
          Sessions
        </Link>
      </div>
    </section>
  );
}

