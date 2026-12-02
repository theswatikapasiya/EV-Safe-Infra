import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { StationStatusBadge } from '@/features/owner-portal/stations/components/StationStatusBadge';
import type { ChargingStation } from '@/features/owner-portal/stations/types/station.types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

/**
 * Projects lat/lng within an India-region bounding box onto a clean SVG viewBox (0..420 x 0..320).
 * Purely illustrative demo positioning — no external map API or GPS accuracy is claimed.
 */
function projectDemoCoords(lat: number, lng: number) {
  const minLat = 8.0;
  const maxLat = 34.0;
  const minLng = 68.0;
  const maxLng = 86.0;

  const x = ((lng - minLng) / (maxLng - minLng)) * 340 + 40;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 250 + 30;

  return {
    x: Math.max(24, Math.min(396, x)),
    y: Math.max(24, Math.min(296, y)),
  };
}

export interface StationLocationPreviewProps {
  stations: ChargingStation[];
  selectedStationId: string | null;
  onSelectStation: (stationId: string) => void;
}

export function StationLocationPreview({
  stations,
  selectedStationId,
  onSelectStation,
}: StationLocationPreviewProps) {
  const activeStation =
    stations.find((s) => s.stationId === selectedStationId) ??
    stations[0] ??
    null;

  return (
    <section
      aria-label="Demo station location preview"
      className="rounded-lg border border-border bg-surface p-4 shadow-xs"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-foreground">
            Map preview — Demo locations
          </h2>
        </div>
        <Badge variant="outline" className="font-mono text-[10px]">
          No Live GPS
        </Badge>
      </div>

      {/* Stylized India Coordinate Grid Schematic */}
      <div className="relative overflow-hidden rounded-md border border-border bg-background">
        <svg
          viewBox="0 0 420 320"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
          role="img"
          aria-label="Illustrative regional coordinate map showing demo charging stations across Indian cities"
        >
          {/* Subtle grid */}
          <defs>
            <pattern
              id="demo-map-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                className="stroke-border"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>
          <rect width="420" height="320" fill="url(#demo-map-grid)" />

          {/* Abstract India Silhouette Outline */}
          <path
            d="M175 26L205 34L228 54L250 78L298 92L325 112L310 138L285 150L265 178L244 205L222 246L205 288L188 294L172 260L148 214L118 176L94 148L72 130L96 105L125 90L146 66L164 42Z"
            className="fill-surface stroke-border-strong"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Station Markers */}
          {stations.map((station) => {
            const { x, y } = projectDemoCoords(
              station.latitude,
              station.longitude,
            );
            const isSelected = activeStation?.stationId === station.stationId;
            const fillClass =
              station.operationalStatus === 'Available'
                ? 'fill-success'
                : station.operationalStatus === 'Occupied'
                  ? 'fill-warning'
                  : station.operationalStatus === 'Maintenance'
                    ? 'fill-destructive'
                    : 'fill-muted-foreground';

            return (
              <g
                key={station.stationId}
                className="cursor-pointer"
                onClick={() => onSelectStation(station.stationId)}
              >
                {isSelected ? (
                  <circle
                    cx={x}
                    cy={y}
                    r="11"
                    className="fill-primary/20 stroke-primary"
                    strokeWidth="1.5"
                  />
                ) : null}
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? '5.5' : '4.5'}
                  className={cn(fillClass, 'stroke-surface')}
                  strokeWidth="1.5"
                />
                <title>
                  {station.name} ({station.city})
                </title>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Marker Readout */}
      {activeStation ? (
        <div className="mt-3 rounded-md border border-border bg-background p-3 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">
                {activeStation.name}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                {activeStation.locality}, {activeStation.city}
              </p>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                Demo Coords: {activeStation.latitude.toFixed(3)}°N,{' '}
                {activeStation.longitude.toFixed(3)}°E
              </p>
            </div>
            <StationStatusBadge status={activeStation.operationalStatus} />
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border pt-2.5">
            <span className="text-muted-foreground">
              {activeStation.availableChargerCount}/{activeStation.chargerCount}{' '}
              available
            </span>
            <Link
              to={ROUTES.app.stationDetail(activeStation.stationId)}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              <span>Inspect Station</span>
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-xs text-muted-foreground">
          No stations match the active filters to display on the preview.
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-success" /> Available
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-warning" /> Occupied
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-destructive" /> Maintenance
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-muted-foreground" /> Offline
        </span>
      </div>

      {activeStation ? (
        <div className="mt-3 lg:hidden">
          <Button asChild variant="outline" size="sm" className="w-full">
            <Link to={ROUTES.app.stationDetail(activeStation.stationId)}>
              View Selected Station
            </Link>
          </Button>
        </div>
      ) : null}
    </section>
  );
}

