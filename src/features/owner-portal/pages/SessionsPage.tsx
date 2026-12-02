import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FastForward,
  ListOrdered,
  Pause,
  Play,
  Square,
  XCircle,
  Zap,
} from 'lucide-react';

import { ROUTES } from '@/config/app';
import { ApiError } from '@/types/api';
import type { SemanticStatus } from '@/types/theme';
import { formatEnergyKwh, formatInr, formatUtcTimestamp } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PageContainer } from '@/features/owner-portal/components/PageContainer';
import {
  useActiveSession,
  useCreateSession,
  useQueueMutations,
  useSessionAction,
  useSessions,
  useUserQueue,
} from '@/features/owner-portal/sessions/hooks/useSessionsAndQueue';
import type {
  QueueStatus,
  SessionStatus,
} from '@/features/owner-portal/sessions/types/session.types';
import { useStations } from '@/features/owner-portal/stations/hooks/useStations';
import { useVehicles } from '@/features/owner-portal/vehicles/hooks/useVehicles';

const SESSION_BADGE_MAP: Record<SessionStatus, SemanticStatus> = {
  REQUESTED: 'info',
  QUEUED: 'degraded',
  AUTHORIZED: 'info',
  ACTIVE: 'info',
  PAUSED: 'degraded',
  COMPLETED: 'operational',
  CANCELLED: 'maintenance',
  FAILED: 'critical',
};

const QUEUE_BADGE_MAP: Record<QueueStatus, SemanticStatus> = {
  WAITING: 'degraded',
  CALLED: 'operational',
  CANCELLED: 'maintenance',
  SERVED: 'info',
  EXPIRED: 'critical',
};

const SELECT_CLASSES =
  'flex h-9 w-full rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-foreground shadow-xs focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/30';

export function SessionsPage() {
  const { data: vehicles = [] } = useVehicles();
  const { data: stationItems = [] } = useStations();
  const {
    data: sessions = [],
    isLoading: sessionsLoading,
    isError: sessionsError,
    error: sessionsErrObj,
    refetch: refetchSessions,
  } = useSessions();
  const { data: activeSession } = useActiveSession();
  const { data: queueEntries = [] } = useUserQueue();

  const createSession = useCreateSession();
  const sessionActions = useSessionAction();
  const queueMutations = useQueueMutations();

  const verifiedVehicles = React.useMemo(
    () => vehicles.filter((v) => v.verificationStatus === 'verified'),
    [vehicles],
  );

  const [vehicleId, setVehicleId] = React.useState('');
  const [stationId, setStationId] = React.useState('');
  const [chargerId, setChargerId] = React.useState('');
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [errorBanner, setErrorBanner] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (verifiedVehicles.length > 0 && !vehicleId) {
      setVehicleId(verifiedVehicles[0].id);
    }
  }, [verifiedVehicles, vehicleId]);

  React.useEffect(() => {
    if (stationItems.length > 0 && !stationId) {
      setStationId(stationItems[0].station.stationId);
    }
  }, [stationItems, stationId]);

  const selectedVehicle = verifiedVehicles.find((v) => v.id === vehicleId);
  const selectedStation = stationItems.find(
    (s) => s.station.stationId === stationId,
  )?.station;

  const compatibleAvailableChargers = React.useMemo(() => {
    if (!selectedStation || !selectedVehicle) return [];
    return selectedStation.chargers.filter(
      (c) =>
        c.status === 'Available' &&
        c.connectorType === selectedVehicle.technicalSpecs.connectorType,
    );
  }, [selectedStation, selectedVehicle]);

  React.useEffect(() => {
    if (compatibleAvailableChargers.length > 0) {
      if (
        !compatibleAvailableChargers.some((c) => c.chargerId === chargerId)
      ) {
        setChargerId(compatibleAvailableChargers[0].chargerId);
      }
    } else {
      setChargerId('');
    }
  }, [compatibleAvailableChargers, chargerId]);

  const runAction = async (fn: () => Promise<unknown>, successMsg: string) => {
    setErrorBanner(null);
    setFeedback(null);
    try {
      await fn();
      setFeedback(successMsg);
    } catch (err) {
      setErrorBanner(
        err instanceof ApiError ? err.message : 'Operation failed.',
      );
    }
  };

  return (
    <PageContainer
      title="Charging Sessions"
      description="Manage server-authorized simulated charging sessions and station queues."
    >
      <div className="space-y-6">
        {feedback ? (
          <div
            role="status"
            className="flex items-center justify-between gap-2 rounded-md border border-success-border bg-success-subtle px-4 py-2.5 text-xs text-foreground"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2
                className="size-4 shrink-0 text-success"
                aria-hidden="true"
              />
              <span>{feedback}</span>
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="cursor-pointer font-medium text-muted-foreground hover:text-foreground"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {errorBanner ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-md border border-destructive-border bg-destructive-subtle px-4 py-2.5 text-xs text-destructive"
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>{errorBanner}</span>
            </span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="cursor-pointer font-medium hover:underline"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {/* Active / Open Session Card */}
        {activeSession ? (
          <section
            aria-label="Current charging session"
            className="rounded-lg border border-primary/30 bg-surface p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-label uppercase tracking-wider text-primary">
                    Open Charging Session
                  </span>
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    SIMULATED
                  </Badge>
                </div>
                <h2 className="mt-1 text-base font-semibold text-foreground">
                  {activeSession.stationName} · {activeSession.chargerName}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Vehicle: {activeSession.vehicleLabel} · Connector:{' '}
                  <span className="font-mono">{activeSession.connectorType}</span>
                </p>
              </div>
              <StatusBadge
                status={SESSION_BADGE_MAP[activeSession.status]}
                label={activeSession.status}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-md border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground">Energy Delivered</p>
                <p className="text-metric mt-1 text-base font-semibold text-foreground">
                  {formatEnergyKwh(activeSession.energyConsumedKwh)}
                </p>
              </div>
              <div className="rounded-md border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground">Estimated Cost</p>
                <p className="text-metric mt-1 text-base font-semibold text-foreground">
                  {formatInr(activeSession.estimatedCostInr)}
                </p>
              </div>
              <div className="rounded-md border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground">Effective Power</p>
                <p className="text-metric mt-1 text-base font-semibold text-foreground">
                  {activeSession.effectivePowerKw} kW
                </p>
              </div>
              <div className="rounded-md border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground">
                  Simulated Elapsed
                </p>
                <p className="text-metric mt-1 text-base font-semibold text-foreground">
                  {Math.round(activeSession.accumulatedActiveSeconds / 60)} min
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
              {activeSession.status === 'AUTHORIZED' ? (
                <Button
                  size="sm"
                  loading={sessionActions.start.isPending}
                  onClick={() =>
                    void runAction(
                      () => sessionActions.start.mutateAsync(activeSession.id),
                      'Charging session started.',
                    )
                  }
                >
                  <Play className="size-3.5" aria-hidden="true" />
                  <span>Start Charging</span>
                </Button>
              ) : null}

              {activeSession.status === 'ACTIVE' ? (
                <>
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={sessionActions.tick.isPending}
                    onClick={() =>
                      void runAction(
                        () => sessionActions.tick.mutateAsync(activeSession.id),
                        'Advanced server-side charging simulation (+1 interval).',
                      )
                    }
                  >
                    <FastForward className="size-3.5" aria-hidden="true" />
                    <span>Advance Simulation Tick</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    loading={sessionActions.pause.isPending}
                    onClick={() =>
                      void runAction(
                        () => sessionActions.pause.mutateAsync(activeSession.id),
                        'Charging session paused.',
                      )
                    }
                  >
                    <Pause className="size-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </Button>
                </>
              ) : null}

              {activeSession.status === 'PAUSED' ? (
                <Button
                  size="sm"
                  loading={sessionActions.resume.isPending}
                  onClick={() =>
                    void runAction(
                      () => sessionActions.resume.mutateAsync(activeSession.id),
                      'Charging session resumed.',
                    )
                  }
                >
                  <Play className="size-3.5" aria-hidden="true" />
                  <span>Resume</span>
                </Button>
              ) : null}

              {activeSession.status === 'ACTIVE' ||
              activeSession.status === 'PAUSED' ? (
                <Button
                  size="sm"
                  loading={sessionActions.complete.isPending}
                  onClick={() =>
                    void runAction(
                      () =>
                        sessionActions.complete.mutateAsync(activeSession.id),
                      'Session completed and simulated billing receipt generated.',
                    )
                  }
                >
                  <Square className="size-3.5" aria-hidden="true" />
                  <span>Complete &amp; Generate Bill</span>
                </Button>
              ) : null}

              {activeSession.status === 'AUTHORIZED' ||
              activeSession.status === 'PAUSED' ? (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:bg-destructive-subtle"
                  loading={sessionActions.cancel.isPending}
                  onClick={() =>
                    void runAction(
                      () => sessionActions.cancel.mutateAsync(activeSession.id),
                      'Charging session cancelled.',
                    )
                  }
                >
                  <XCircle className="size-3.5" aria-hidden="true" />
                  <span>Cancel</span>
                </Button>
              ) : null}
            </div>
          </section>
        ) : (
          /* Start New Simulated Session / Join Queue Form */
          <section
            aria-label="Initiate simulated charging session or join queue"
            className="rounded-lg border border-border bg-surface p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-section-heading text-foreground">
                  Start Simulated Charging Session
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Select a Verified vehicle, station, and compatible charger.
                </p>
              </div>
              <Badge variant="outline" className="font-mono text-[10px]">
                Server-Validated
              </Badge>
            </div>

            {verifiedVehicles.length === 0 ? (
              <div className="mt-4 rounded-md border border-dashed border-border bg-background p-4 text-xs text-secondary-foreground">
                <p>
                  You need at least one <strong>Verified</strong> vehicle before
                  initiating a charging session or joining a queue.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link to={ROUTES.app.vehicles}>Manage My Vehicles</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link to={ROUTES.app.vehiclesRegister}>
                      Register Vehicle
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="sess-vehicle">Verified Vehicle</Label>
                  <select
                    id="sess-vehicle"
                    className={SELECT_CLASSES}
                    value={vehicleId}
                    onChange={(e) => setVehicleId(e.target.value)}
                  >
                    {verifiedVehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.manufacturer} {v.model} ({v.technicalSpecs.connectorType})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="sess-station">Charging Station</Label>
                  <select
                    id="sess-station"
                    className={SELECT_CLASSES}
                    value={stationId}
                    onChange={(e) => setStationId(e.target.value)}
                  >
                    {stationItems.map((item) => (
                      <option
                        key={item.station.stationId}
                        value={item.station.stationId}
                      >
                        {item.station.name} ({item.station.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="sess-charger">Compatible Charger</Label>
                  <select
                    id="sess-charger"
                    className={SELECT_CLASSES}
                    value={chargerId}
                    onChange={(e) => setChargerId(e.target.value)}
                    disabled={compatibleAvailableChargers.length === 0}
                  >
                    {compatibleAvailableChargers.length === 0 ? (
                      <option value="">No available matching charger</option>
                    ) : (
                      compatibleAvailableChargers.map((c) => (
                        <option key={c.chargerId} value={c.chargerId}>
                          {c.chargerName} · {c.powerKw} kW ({c.connectorType})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            )}

            {verifiedVehicles.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <Button
                  size="sm"
                  disabled={!chargerId || createSession.isPending}
                  loading={createSession.isPending}
                  onClick={() =>
                    void runAction(
                      () =>
                        createSession.mutateAsync({
                          vehicleId,
                          stationId,
                          chargerId,
                          startImmediately: true,
                        }),
                      'Simulated charging session authorized and started.',
                    )
                  }
                >
                  <Zap className="size-3.5" aria-hidden="true" />
                  <span>Start Simulated Session</span>
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  disabled={!stationId || !vehicleId || queueMutations.join.isPending}
                  loading={queueMutations.join.isPending}
                  onClick={() =>
                    void runAction(
                      () =>
                        queueMutations.join.mutateAsync({
                          stationId,
                          vehicleId,
                        }),
                      'Joined station charging queue.',
                    )
                  }
                >
                  <ListOrdered className="size-3.5" aria-hidden="true" />
                  <span>Join Station Queue</span>
                </Button>
              </div>
            ) : null}
          </section>
        )}

        {/* Queue Entries */}
        {queueEntries.length > 0 ? (
          <section
            aria-label="Your charging queue entries"
            className="rounded-lg border border-border bg-surface p-5 shadow-xs"
          >
            <h2 className="text-section-heading text-foreground">
              Station Queue Entries
            </h2>
            <div className="mt-3 space-y-2.5">
              {queueEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col gap-3 rounded-md border border-border bg-background p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-0.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground">
                        {entry.stationName}
                      </span>
                      <StatusBadge
                        status={QUEUE_BADGE_MAP[entry.status]}
                        label={entry.status}
                      />
                      {entry.status === 'WAITING' ? (
                        <span className="font-mono text-primary">
                          Position #{entry.position}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-muted-foreground">
                      Vehicle: {entry.vehicleLabel} · Joined:{' '}
                      {formatUtcTimestamp(entry.joinedAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {entry.status === 'CALLED' ? (
                      <Button
                        size="sm"
                        loading={queueMutations.startFromQueue.isPending}
                        onClick={() =>
                          void runAction(
                            () =>
                              queueMutations.startFromQueue.mutateAsync(
                                entry.id,
                              ),
                            'Started charging session from called queue entry.',
                          )
                        }
                      >
                        <Zap className="size-3.5" aria-hidden="true" />
                        <span>Start Session</span>
                      </Button>
                    ) : null}

                    {entry.status === 'WAITING' || entry.status === 'CALLED' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        loading={queueMutations.cancel.isPending}
                        onClick={() =>
                          void runAction(
                            () => queueMutations.cancel.mutateAsync(entry.id),
                            'Cancelled queue entry.',
                          )
                        }
                      >
                        Cancel Queue
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Session History */}
        <section
          aria-label="Charging session history"
          className="rounded-lg border border-border bg-surface p-5 shadow-xs"
        >
          <h2 className="mb-3 text-section-heading text-foreground">
            Session History
          </h2>

          {sessionsLoading ? (
            <LoadingState variant="skeleton" rows={4} />
          ) : sessionsError ? (
            <ErrorState
              title="Unable to load charging sessions"
              description={
                sessionsErrObj instanceof ApiError
                  ? sessionsErrObj.message
                  : 'Could not retrieve sessions from the backend.'
              }
              onRetry={() => void refetchSessions()}
            />
          ) : sessions.length === 0 ? (
            <EmptyState
              icon={<Zap className="size-4" aria-hidden="true" />}
              title="No charging sessions yet."
              description="Start a simulated session above or from a compatible charging station."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Started / Created</TableHead>
                  <TableHead>Station &amp; Charger</TableHead>
                  <TableHead className="hidden md:table-cell">Vehicle</TableHead>
                  <TableHead className="text-right">Energy</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatUtcTimestamp(s.startTime ?? s.createdAt)}
                    </TableCell>
                    <TableCell className="text-xs">
                      <p className="font-medium text-foreground">
                        {s.stationName}
                      </p>
                      <p className="text-muted-foreground">
                        {s.chargerName} ({s.connectorType})
                      </p>
                    </TableCell>
                    <TableCell className="hidden text-xs text-muted-foreground md:table-cell">
                      {s.vehicleLabel}
                    </TableCell>
                    <TableCell className="text-metric text-right text-xs font-medium text-foreground">
                      {formatEnergyKwh(s.energyConsumedKwh)}
                    </TableCell>
                    <TableCell className="text-metric text-right text-xs font-semibold text-foreground">
                      {formatInr(s.finalCostInr ?? s.estimatedCostInr)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={SESSION_BADGE_MAP[s.status]}
                        label={s.status}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
