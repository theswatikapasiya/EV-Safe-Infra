import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/queryKeys';
import type { BackendChargerStatus } from '@/services/mappers/commandMappers';
import { operatorService } from '@/features/operator-portal/services/operator.service';
import type { SessionStatus } from '@/features/owner-portal/sessions/types/session.types';

export function useOperatorOverview() {
  return useQuery({
    queryKey: queryKeys.operator.overview,
    queryFn: () => operatorService.getOverview(),
  });
}

export function useOperatorStations(filters?: {
  search?: string;
  status?: BackendChargerStatus;
}) {
  return useQuery({
    queryKey: queryKeys.operator.stations(filters),
    queryFn: () => operatorService.getStations(filters),
  });
}

export function useOperatorStationDetail(stationId: string) {
  return useQuery({
    queryKey: queryKeys.operator.stationDetail(stationId),
    queryFn: () => operatorService.getStationDetail(stationId),
    enabled: Boolean(stationId),
  });
}

export function useOperatorChargers(filters?: {
  stationId?: string;
  status?: BackendChargerStatus;
}) {
  return useQuery({
    queryKey: queryKeys.operator.chargers(filters),
    queryFn: () => operatorService.getChargers(filters),
  });
}

export function useUpdateOperatorChargerStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      chargerId,
      status,
    }: {
      chargerId: string;
      status: BackendChargerStatus;
    }) => operatorService.updateChargerStatus(chargerId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['operator'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stations.all });
    },
  });
}

export function useOperatorSessions(filters?: {
  stationId?: string;
  status?: SessionStatus;
}) {
  return useQuery({
    queryKey: queryKeys.operator.sessions(filters),
    queryFn: () => operatorService.getSessions(filters),
  });
}

export function useOperatorQueue(stationId?: string) {
  return useQuery({
    queryKey: queryKeys.operator.queue(stationId),
    queryFn: () => operatorService.getQueue(stationId),
  });
}

export function useAdvanceOperatorQueue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (stationId: string) =>
      operatorService.advanceStationQueue(stationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['operator'] });
      void queryClient.invalidateQueries({ queryKey: ['queue'] });
    },
  });
}

export function useOperatorMaintenance() {
  return useQuery({
    queryKey: queryKeys.operator.maintenance,
    queryFn: () => operatorService.getMaintenance(),
  });
}

export function useOperatorActivity(stationId?: string) {
  return useQuery({
    queryKey: queryKeys.operator.activity(stationId),
    queryFn: () => operatorService.getActivity(stationId),
  });
}

