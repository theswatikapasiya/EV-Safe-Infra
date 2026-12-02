import { History } from 'lucide-react';

import type { AuditLogRecord } from '@/services/mappers/commandMappers';
import { formatUtcTimestamp } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export interface AuditLogTableProps {
  logs: AuditLogRecord[];
  showIpColumn?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function AuditLogTable({
  logs,
  showIpColumn = false,
  emptyTitle = 'No activity records yet',
  emptyDescription = 'Backend-recorded actions and security events will appear here.',
}: AuditLogTableProps) {
  if (logs.length === 0) {
    return (
      <EmptyState
        icon={<History className="size-4" aria-hidden="true" />}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Timestamp</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Actor</TableHead>
            <TableHead>Resource</TableHead>
            <TableHead>Result</TableHead>
            {showIpColumn ? <TableHead>Source IP</TableHead> : null}
            <TableHead>Details</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell className="text-metric whitespace-nowrap text-xs text-muted-foreground">
                {formatUtcTimestamp(log.createdAt)}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <div className="flex items-center gap-1.5">
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {log.category}
                  </Badge>
                  <span className="font-mono text-xs font-medium text-foreground">
                    {log.action}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-xs">
                <div className="font-medium text-foreground">{log.actorEmail}</div>
                <div className="font-mono text-[10px] text-muted-foreground">
                  {log.actorRole}
                </div>
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {log.resourceType}:{log.resourceId}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <StatusBadge
                  status={
                    log.result === 'SUCCESS'
                      ? 'operational'
                      : log.result === 'DENIED'
                        ? 'critical'
                        : 'degraded'
                  }
                  label={log.result}
                />
              </TableCell>
              {showIpColumn ? (
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {log.ipAddress ?? '—'}
                </TableCell>
              ) : null}
              <TableCell className="max-w-xs text-xs text-secondary-foreground">
                {log.detail || '—'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

