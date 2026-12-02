import * as React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Car,
  CheckCircle2,
  Clock,
  IndianRupee,
  ListOrdered,
  MapPin,
  Navigation,
  Plug,
  Star,
  XCircle,
  Zap,
} from 'lucide-react';

import { ROUTES } from '@/config/app';
import { ApiError } from '@/types/api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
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
import { VehicleStatusBadge } from '@/features/owner-portal/dashboard/components/VehicleStatusBadge';
import {
  useCreateSession,
  useQueueMutations,
} from '@/features/owner-portal/sessions/hooks/useSessionsAndQueue';
import { StationChargersTable } from '@/features/owner-portal/stations/components/StationChargersTable';
import { StationStatusBadge } from '@/features/owner-portal/stations/components/StationStatusBadge';
import { useStationDetail } from '@/features/owner-portal/stations/hooks/useStations';
import { useVehicles } from '@/features/owner-portal/vehicles/hooks/useVehicles';
import { cn } from '@/utils/cn';

export function StationDetailsPage() {
  const { stationId } = useParams<{ stationId: string }>();
  const navigate = useNavigate();
  const { data: vehicles = [] } = useVehicles();
  const [selectedVehicleId, setSelectedVehicleId] = React.useState<string>('');
  const [navNoticeOpen, setNavNoticeOpen] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (vehicles.length === 0) {
      setSelectedVehicleId('');
      return;
    }
    if (!selectedVehicleId || !vehicles.some((v) => v.id === selectedVehicleId)) {
      const preferred =
        vehicles.find((v) => v.verificationStatus === 'verified') ?? vehicles[0];
      setSelectedVehicleId(preferred.id);
    }
  }, [vehicles, selectedVehicleId]);

  const {
    data: record,
    isLoading,
    isError,
    error,
    refetch,
  } = useStationDetail(stationId, selectedVehicleId || undefined);

  const createSession = useCreateSession();
  const queueMutations = useQueueMutations();

  const selectedVehicle =
    vehicles.find((v) => v.id === selectedVehicleId) ?? null;

  if (isLoading) {
    return <LoadingState variant="skeleton" rows={5} />;
  }

  if (isError) {
    return (
      <ErrorState
        title="Unable to load station details"
        description={
          error instanceof ApiError
            ? error.message
            : 'Could not retrieve details for this station.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  if (!record) {
    return (
      <div className="mx-auto max-w-4xl">
        <EmptyState
          icon={<MapPin className="size-4" aria-hidden="true" />}
          title="Station not found"
          description={`No station matches ID "${stationId ?? ''}".`}
          action={
            <Button asChild variant="outline" size="sm">
              <Link to={ROUTES.app.stations}>
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Back to Stations</span>
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const { station, compatibility } = record;

  const firstAvailableCompatibleCharger = selectedVehicle
    ? station.chargers.find(
        (c) =>
          c.status === 'Available' &&
          c.connectorType === selectedVehicle.technicalSpecs.connectorType,
      )
    : undefined;

  const handleStartSimulatedSession = async () => {
    if (!selectedVehicle || !firstAvailableCompatibleCharger) return;
    setActionError(null);
    try {
      await createSession.mutateAsync({
        vehicleId: selectedVehicle.id,
        stationId: station.stationId,
        chargerId: firstAvailableCompatibleCharger.chargerId,
        startImmediately: true,
      });
      navigate(ROUTES.app.sessions);
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Unable to initiate charging session.',
      );
    }
  };

  const handleJoinQueue = async () => {
    if (!selectedVehicle) return;
    setActionError(null);
    try {
      await queueMutations.join.mutateAsync({
        stationId: station.stationId,
        vehicleId: selectedVehicle.id,
      });
      navigate(ROUTES.app.sessions);
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : 'Unable to join station queue.',
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div>
        <Button asChild variant="outline" size="sm">
          <Link to={ROUTES.app.stations}>
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Stations</span>
          </Link>
        </Button>
      </div>

      {actionError ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-md border border-destructive-border bg-destructive-subtle px-4 py-3 text-xs text-destructive"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{actionError}</span>
          </span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="cursor-pointer font-medium hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <header className="rounded-lg border border-border bg-surface p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium text-muted-foreground">
                {station.stationId}
              </span>
              <Badge variant="secondary" className="font-mono text-[10px]">
                DEMO STATION
              </Badge>
              <StationStatusBadge status={station.operationalStatus} />
              {station.rating !== undefined ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                  <Star
                    className="size-3.5 fill-warning text-warning"
                    aria-hidden="true"
                  />
                  <span className="text-metric">{station.rating.toFixed(1)}</span>
                </span>
              ) : null}
            </div>

            <h1 className="text-page-heading text-foreground">{station.name}</h1>

            <p className="text-xs font-medium text-secondary-foreground">
              Operator: {station.operator}
            </p>
            <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>
                {station.address}, {station.locality}, {station.city}
              </span>
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setNavNoticeOpen(true)}
            >
              <Navigation className="size-3.5" aria-hidden="true" />
              <span>Navigate (Demo)</span>
            </Button>

            {selectedVehicle &&
            selectedVehicle.verificationStatus === 'verified' &&
            firstAvailableCompatibleCharger ? (
              <Button
                type="button"
                size="sm"
                loading={createSession.isPending}
                onClick={() => void handleStartSimulatedSession()}
              >
                <Zap className="size-3.5" aria-hidden="true" />
                <span>Start Simulated Charge</span>
              </Button>
            ) : selectedVehicle &&
              selectedVehicle.verificationStatus === 'verified' &&
              compatibility &&
              compatibility.status !== 'incompatible' ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                loading={queueMutations.join.isPending}
                onClick={() => void handleJoinQueue()}
              >
                <ListOrdered className="size-3.5" aria-hidden="true" />
                <span>Join Queue</span>
              </Button>
            ) : null}
          </div>
        </div>

        <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-secondary-foreground">
          {station.description}
        </p>
      </header>

      <section
        aria-label="Station overview specifications"
        className="grid grid-cols-2 divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface shadow-xs sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0"
      >
        <div className="p-4">
          <p className="text-xs text-muted-foreground">Total Chargers</p>
          <p className="text-metric mt-1 text-lg font-semibold text-foreground">
            {station.chargerCount}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-muted-foreground">Available</p>
          <p className="text-metric mt-1 text-lg font-semibold text-foreground">
            {station.availableChargerCount}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-muted-foreground">Max Power</p>
          <p className="text-metric mt-1 text-lg font-semibold text-foreground">
            {station.maxPowerKw} kW
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-muted-foreground">Connectors</p>
          <p className="mt-1 font-mono text-xs font-semibold text-foreground">
            {station.connectorTypes.join(', ')}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-muted-foreground">Starting Tariff</p>
          <p className="text-metric mt-1 text-lg font-semibold text-foreground">
            ₹{station.pricing.startingPerKwhInr}/kWh
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-muted-foreground">Operating Hours</p>
          <p className="mt-1 text-xs font-semibold text-foreground">
            {station.operatingHours.label}
          </p>
        </div>
      </section>

      <section
        aria-label="Vehicle connector compatibility"
        className="rounded-lg border border-border bg-surface p-5 shadow-xs"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Car className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-section-heading text-foreground">
              Vehicle Compatibility (Server-Calculated)
            </h2>
          </div>

          {vehicles.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Select vehicle for compatibility check"
                value={selectedVehicle?.id ?? ''}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                className="h-9 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground shadow-xs focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/30"
              >
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.manufacturer} {vehicle.model} ·{' '}
                    {vehicle.technicalSpecs.connectorType}
                  </option>
                ))}
              </select>
              {selectedVehicle ? (
                <VehicleStatusBadge status={selectedVehicle.verificationStatus} />
              ) : null}
            </div>
          ) : null}
        </div>

        {vehicles.length === 0 ? (
          <div className="mt-4 flex flex-col gap-3 rounded-md border border-dashed border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-secondary-foreground">
              Register a vehicle to discover charging stations compatible with
              your connector.
            </p>
            <Button asChild size="sm" className="w-fit">
              <Link to={ROUTES.app.vehiclesRegister}>Register Vehicle</Link>
            </Button>
          </div>
        ) : compatibility ? (
          <div
            className={cn(
              'mt-4 flex items-start gap-2.5 rounded-md border p-3.5 text-xs',
              compatibility.status === 'compatible'
                ? 'border-success-border bg-success-subtle/60 text-foreground'
                : compatibility.status === 'partial'
                  ? 'border-warning-border bg-warning-subtle/60 text-foreground'
                  : 'border-border bg-muted/50 text-muted-foreground',
            )}
          >
            {compatibility.status === 'compatible' ? (
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-success"
                aria-hidden="true"
              />
            ) : compatibility.status === 'incompatible' ? (
              <XCircle
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            ) : (
              <Plug
                className="mt-0.5 size-4 shrink-0 text-warning"
                aria-hidden="true"
              />
            )}
            <div>
              <p className="font-semibold">{compatibility.label}</p>
              <p className="mt-0.5 leading-relaxed">{compatibility.note}</p>
            </div>
          </div>
        ) : null}
      </section>

      <section
        aria-label="Station chargers"
        className="rounded-lg border border-border bg-surface p-5 shadow-xs"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-section-heading text-foreground">
              Available Chargers &amp; Connectors
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Individual units persisted for this station ({station.lastUpdated}).
            </p>
          </div>
          <Badge variant="outline" className="font-mono text-[11px]">
            {station.chargerCount} Units
          </Badge>
        </div>

        <StationChargersTable
          chargers={station.chargers}
          highlightedConnector={selectedVehicle?.technicalSpecs.connectorType}
        />
      </section>

      <div className="grid gap-5 md:grid-cols-3">
        <section
          aria-label="Charging tariffs"
          className="rounded-lg border border-border bg-surface p-5 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <IndianRupee className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-section-heading text-foreground">Pricing</h2>
          </div>
          <div className="mt-4 space-y-2.5 text-xs">
            {station.pricing.acPerKwhInr !== undefined ? (
              <div className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2.5">
                <span className="font-medium text-foreground">AC Charging</span>
                <span className="text-metric font-semibold text-foreground">
                  ₹{station.pricing.acPerKwhInr}/kWh
                </span>
              </div>
            ) : null}
            {station.pricing.dcPerKwhInr !== undefined ? (
              <div className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2.5">
                <span className="font-medium text-foreground">
                  DC Fast Charging
                </span>
                <span className="text-metric font-semibold text-foreground">
                  ₹{station.pricing.dcPerKwhInr}/kWh
                </span>
              </div>
            ) : null}
          </div>
        </section>

        <section
          aria-label="Station amenities"
          className="rounded-lg border border-border bg-surface p-5 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <Zap className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-section-heading text-foreground">Amenities</h2>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {station.amenities.map((amenity) => (
              <Badge key={amenity} variant="secondary">
                {amenity}
              </Badge>
            ))}
          </div>
        </section>

        <section
          aria-label="Operating hours and location"
          className="rounded-lg border border-border bg-surface p-5 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-section-heading text-foreground">
              Hours &amp; Location
            </h2>
          </div>
          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-md border border-border bg-background p-3">
              <p className="text-muted-foreground">Schedule</p>
              <p className="mt-0.5 font-semibold text-foreground">
                {station.operatingHours.label}
              </p>
            </div>
            <div className="rounded-md border border-border bg-background p-3">
              <p className="text-muted-foreground">
                Map preview — Demo locations
              </p>
              <p className="mt-0.5 font-mono font-medium text-foreground">
                {station.latitude.toFixed(4)}°N, {station.longitude.toFixed(4)}°E
              </p>
            </div>
          </div>
        </section>
      </div>

      <Dialog open={navNoticeOpen} onOpenChange={setNavNoticeOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>External Navigation (Demo Placeholder)</DialogTitle>
            <DialogDescription>
              Turn-by-turn navigation for{' '}
              <strong className="text-foreground">{station.name}</strong> is not
              connected.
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
    </div>
  );
}
