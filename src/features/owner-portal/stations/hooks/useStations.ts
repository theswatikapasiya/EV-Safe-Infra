import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/queryKeys';
import { stationService } from '@/features/owner-portal/stations/services/station.service';

export function useStations(vehicleId?: string) {
  return useQuery({
    queryKey: [...queryKeys.stations.all, vehicleId ?? 'none'],
    queryFn: () => stationService.getStations(undefined, vehicleId),
  });
}

export function useStationDetail(
  stationId: string | undefined,
  vehicleId?: string,
) {
  return useQuery({
    queryKey: [...queryKeys.stations.detail(stationId ?? 'unknown'), vehicleId ?? 'none'],
    queryFn: () =>
      stationId
        ? stationService.getStationById(stationId, vehicleId)
        : Promise.resolve(null),
    enabled: Boolean(stationId),
  });
}
