import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { AccountStatus, UserRole } from '@/services/auth/auth.service';
import { queryKeys } from '@/services/queryKeys';
import type {
  AuditCategory,
  AuditResult,
  BackendChargerStatus,
} from '@/services/mappers/commandMappers';
import { adminService } from '@/features/admin-portal/services/admin.service';
import type { SessionStatus } from '@/features/owner-portal/sessions/types/session.types';

export function useAdminOverview() {
  return useQuery({
    queryKey: queryKeys.admin.overview,
    queryFn: () => adminService.getOverview(),
  });
}

export function useAdminUsers(filters?: {
  search?: string;
  role?: UserRole;
  accountStatus?: AccountStatus;
}) {
  return useQuery({
    queryKey: queryKeys.admin.users(filters),
    queryFn: () => adminService.getUsers(filters),
  });
}

export function useUpdateAdminUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) =>
      adminService.updateUserRole(userId, role),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useUpdateAdminUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      accountStatus,
    }: {
      userId: string;
      accountStatus: AccountStatus;
    }) => adminService.updateUserStatus(userId, accountStatus),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useAdminStations() {
  return useQuery({
    queryKey: queryKeys.admin.stations,
    queryFn: () => adminService.getStations(),
  });
}

export function useAssignAdminOperator() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      stationId,
      operatorUserId,
    }: {
      stationId: string;
      operatorUserId: string;
    }) => adminService.assignOperator(stationId, operatorUserId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useRemoveAdminOperator() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      stationId,
      userId,
    }: {
      stationId: string;
      userId: string;
    }) => adminService.removeOperatorAssignment(stationId, userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useAdminChargers(filters?: {
  stationId?: string;
  status?: BackendChargerStatus;
}) {
  return useQuery({
    queryKey: queryKeys.admin.chargers(filters),
    queryFn: () => adminService.getChargers(filters),
  });
}

export function useUpdateAdminChargerStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      stationId,
      chargerId,
      status,
    }: {
      stationId: string;
      chargerId: string;
      status: BackendChargerStatus;
    }) => adminService.updateChargerStatus(stationId, chargerId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useAdminSessions(filters?: {
  stationId?: string;
  status?: SessionStatus;
}) {
  return useQuery({
    queryKey: queryKeys.admin.sessions(filters),
    queryFn: () => adminService.getSessions(filters),
  });
}

export function useAdminAuditLogs(filters?: {
  category?: AuditCategory;
  result?: AuditResult;
  search?: string;
}) {
  return useQuery({
    queryKey: queryKeys.admin.auditLogs(filters),
    queryFn: () => adminService.getAuditLogs(filters),
  });
}

export function useAdminSystemHealth() {
  return useQuery({
    queryKey: queryKeys.admin.systemHealth,
    queryFn: () => adminService.getSystemHealth(),
  });
}

export function useAdminSecurityOverview() {
  return useQuery({
    queryKey: queryKeys.admin.securityOverview,
    queryFn: () => adminService.getSecurityOverview(),
  });
}

export function useAttackLabStatus() {
  return useQuery({
    queryKey: queryKeys.admin.attackLabStatus,
    queryFn: () => adminService.getAttackLabStatus(),
  });
}

