import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Navigation,
  Plug,
  Star,
  XCircle,
  Zap,
} from 'lucide-react';

import { ROUTES } from '@/config/app';
import { StationStatusBadge } from '@/features/owner-portal/stations/components/StationStatusBadge';
import type {
  ChargingStation,
  CompatibilityResult,
} from '@/features/owner-portal/stations/types/station.types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/utils/cn';

export interface StationCardProps {
  station: ChargingStation;
  compatibility: CompatibilityResult | null;
  highlighted?: boolean;
  onFocusOnMap?: (stationId: string) => void;
}

export function StationCard({
  station,
  compatibility,
  highlighted = false,
  onFocusOnMap,
}: StationCardProps) {
  const [navNoticeOpen, setNavNoticeOpen] = React.useState(false);

  return (
    <>
      <article
        className={cn(
          'flex flex-col justify-between rounded-lg border bg-surface p-5 shadow-xs transition-colors',
          highlighted
            ? 'border-primary ring-1 ring-primary/25'
            : 'border-border hover:border-border-strong',
        )}
      >
        <div>
          {/* Top Title & Status */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-medium text-muted-foreground">
                  {station.stationId}
                </span>
                {station.rating !== undefined ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                    <Star
                      className="size-3 fill-warning text-warning"
                      aria-hidden="true"
                    />
                    <span className="text-metric">{station.rating.toFixed(1)}</span>
                  </span>
                ) : null}
              </div>

              <h3 className="mt-1 text-base font-semibold text-foreground">
                <Link
                  to={ROUTES.app.stationDetail(station.stationId)}
                  className="hover:text-primary hover:underline"
                >
                  {station.name}
                </Link>
              </h3>

              <p className="mt-0.5 flex items-start gap-1.5 text-xs text-muted-foreground">
                <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {station.address}, {station.locality}, {station.city}
                </span>
              </p>
            </div>

            <StationStatusBadge status={station.operationalStatus} />
          </div>

          {/* Compatibility Strip (if vehicle selected) */}
          {compatibility ? (
            <div
              className={cn(
                'mt-3 flex items-start gap-2 rounded-md border px-3 py-2 text-xs',
                compatibility.status === 'compatible'
                  ? 'border-success-border bg-success-subtle/60 text-foreground'
                  : compatibility.status === 'partial'
                    ? 'border-warning-border bg-warning-subtle/60 text-foreground'
                    : 'border-border bg-muted/50 text-muted-foreground',
              )}
            >
              {compatibility.status === 'compatible' ? (
                <CheckCircle2
                  className="mt-0.5 size-3.5 shrink-0 text-success"
                  aria-hidden="true"
                />
              ) : compatibility.status === 'incompatible' ? (
                <XCircle
                  className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              ) : (
                <Plug
                  className="mt-0.5 size-3.5 shrink-0 text-warning"
                  aria-hidden="true"
                />
              )}
              <div>
                <span className="font-semibold">{compatibility.label}:</span>{' '}
                <span>{compatibility.note}</span>
              </div>
            </div>
          ) : null}

          {/* Key Operational Specs */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-y border-border py-3 text-xs sm:grid-cols-4">
            <div>
              <p className="text-muted-foreground">Chargers (Demo)</p>
              <p className="text-metric mt-0.5 font-semibold text-foreground">
                {station.availableChargerCount} / {station.chargerCount} avail
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Max Output</p>
              <p className="text-metric mt-0.5 flex items-center gap-1 font-semibold text-foreground">
                <Zap className="size-3 text-primary" aria-hidden="true" />
                <span>{station.maxPowerKw} kW</span>
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Starting Tariff</p>
              <p className="text-metric mt-0.5 font-semibold text-foreground">
                ₹{station.pricing.startingPerKwhInr}/kWh
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Distance</p>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                Unavailable (Demo)
              </p>
            </div>
          </div>

          {/* Connectors + Amenities */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {station.connectorTypes.map((connector) => (
                <Badge
                  key={connector}
                  variant="secondary"
                  className="font-mono text-[11px]"
                >
                  {connector}
                </Badge>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
              {station.amenities.slice(0, 3).map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-sm border border-border bg-background px-1.5 py-0.5"
                >
                  {amenity}
                </span>
              ))}
              {station.amenities.length > 3 ? (
                <span>+{station.amenities.length - 3}</span>
              ) : null}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setNavNoticeOpen(true)}
            >
              <Navigation className="size-3.5" aria-hidden="true" />
              <span>Navigate</span>
            </Button>
            {onFocusOnMap ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onFocusOnMap(station.stationId)}
                className="hidden lg:inline-flex"
              >
                <MapPin className="size-3.5" aria-hidden="true" />
                <span>Locate on Preview</span>
              </Button>
            ) : null}
          </div>

          <Button asChild size="sm">
            <Link to={ROUTES.app.stationDetail(station.stationId)}>
              <span>View Details</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </article>

      {/* Demo Navigation Placeholder Dialog */}
      <Dialog open={navNoticeOpen} onOpenChange={setNavNoticeOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>External Navigation (Demo Placeholder)</DialogTitle>
            <DialogDescription>
              Turn-by-turn navigation for{' '}
              <strong className="text-foreground">{station.name}</strong> is not
              connected in Phase 7.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-3 rounded-md border border-border bg-muted/50 p-3 text-xs leading-relaxed text-secondary-foreground">
            <p>
              <strong>Address:</strong> {station.address}, {station.locality},{' '}
              {station.city}
            </p>
            <p className="mt-1 font-mono text-[11px]">
              Demo Coordinates: {station.latitude.toFixed(4)}°N,{' '}
              {station.longitude.toFixed(4)}°E
            </p>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button size="sm">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

