import { Zap } from 'lucide-react';

import { StationStatusBadge } from '@/features/owner-portal/stations/components/StationStatusBadge';
import type { Charger } from '@/features/owner-portal/stations/types/station.types';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export interface StationChargersTableProps {
  chargers: Charger[];
  highlightedConnector?: string;
}

export function StationChargersTable({
  chargers,
  highlightedConnector,
}: StationChargersTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Charger</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Connector</TableHead>
          <TableHead className="text-right">Power Output</TableHead>
          <TableHead>Status (Demo)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {chargers.map((charger) => {
          const isMatch =
            highlightedConnector &&
            charger.connectorType === highlightedConnector;

          return (
            <TableRow key={charger.chargerId}>
              <TableCell>
                <p className="text-xs font-semibold text-foreground">
                  {charger.chargerName}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  {charger.chargerId}
                </p>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="font-mono text-[11px]">
                  {charger.chargerType}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-medium text-foreground">
                    {charger.connectorType}
                  </span>
                  {isMatch ? (
                    <Badge variant="success" className="text-[10px]">
                      Matches Vehicle
                    </Badge>
                  ) : null}
                </div>
              </TableCell>
              <TableCell className="text-metric text-right text-xs font-semibold text-foreground">
                <span className="inline-flex items-center gap-1">
                  <Zap className="size-3 text-primary" aria-hidden="true" />
                  {charger.powerKw} kW
                </span>
              </TableCell>
              <TableCell>
                <StationStatusBadge status={charger.status} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

