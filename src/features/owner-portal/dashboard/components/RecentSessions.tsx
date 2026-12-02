import { Link } from 'react-router-dom';
import { ArrowRight, Zap } from 'lucide-react';

import { ROUTES } from '@/config/app';
import type {
  ChargingSession,
  ChargingSessionStatus,
} from '@/features/owner-portal/dashboard/types/dashboard.types';
import type { SemanticStatus } from '@/types/theme';
import { formatEnergyKwh, formatInr } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const SESSION_STATUS_MAP: Record<ChargingSessionStatus, SemanticStatus> = {
  Completed: 'operational',
  'In Progress': 'info',
  Cancelled: 'degraded',
  Failed: 'critical',
};

export interface RecentSessionsProps {
  sessions: ChargingSession[];
}

export function RecentSessions({ sessions }: RecentSessionsProps) {
  const visibleSessions = sessions.slice(0, 5);

  return (
    <section
      aria-label="Recent charging sessions"
      className="rounded-lg border border-border bg-surface p-5 shadow-xs"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-section-heading text-foreground">
            Recent Sessions
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Showing up to 5 recent sessions for the selected period.
          </p>
        </div>

        <Link
          to={ROUTES.app.sessions}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <span>View All Sessions</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {visibleSessions.length === 0 ? (
        <EmptyState
          icon={<Zap className="size-4" aria-hidden="true" />}
          title="No charging sessions yet"
          description="Your recent charging sessions for this period will appear here."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Charging Station</TableHead>
              <TableHead className="hidden md:table-cell">Vehicle</TableHead>
              <TableHead className="text-right">Energy Consumed</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleSessions.map((session) => (
              <TableRow key={session.id}>
                <TableCell className="whitespace-nowrap text-xs font-medium text-foreground">
                  {session.dateLabel}
                </TableCell>
                <TableCell className="min-w-44 text-xs text-foreground">
                  {session.stationName}
                </TableCell>
                <TableCell className="hidden whitespace-nowrap font-mono text-xs text-muted-foreground md:table-cell">
                  {session.vehicleLabel}
                </TableCell>
                <TableCell className="text-metric whitespace-nowrap text-right text-xs text-foreground">
                  {formatEnergyKwh(session.energyKwh)}
                </TableCell>
                <TableCell className="text-metric whitespace-nowrap text-right text-xs font-medium text-foreground">
                  {formatInr(session.amountInr)}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <StatusBadge
                    status={SESSION_STATUS_MAP[session.status]}
                    label={session.status}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}

