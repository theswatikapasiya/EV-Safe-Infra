import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/queryKeys';
import { vehicleService } from '@/features/owner-portal/vehicles/services/vehicle.service';
import type {
  VehicleEditInput,
  VehicleRegistration,
} from '@/features/owner-portal/vehicles/types/vehicle.types';

export function useVehicles() {
  return useQuery({
    queryKey: queryKeys.vehicles.all,
    queryFn: () => vehicleService.getVehicles(),
  });
}

function useInvalidateVehicleQueries() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all }),
      queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] }),
    ]);
  };
}

export function useCreateVehicleDraft() {
  const invalidate = useInvalidateVehicleQueries();

  return useMutation({
    mutationFn: (payload: VehicleRegistration) =>
      vehicleService.createVehicleDraft(payload),
    onSuccess: invalidate,
  });
}

export function useSubmitVehicleForVerification() {
  const invalidate = useInvalidateVehicleQueries();

  return useMutation({
    mutationFn: (payload: VehicleRegistration) =>
      vehicleService.submitVehicleForVerification(payload),
    onSuccess: invalidate,
  });
}

export function useSubmitExistingDraft() {
  const invalidate = useInvalidateVehicleQueries();

  return useMutation({
    mutationFn: (vehicleId: string) =>
      vehicleService.submitExistingDraft(vehicleId),
    onSuccess: invalidate,
  });
}

export function useUpdateVehicle() {
  const invalidate = useInvalidateVehicleQueries();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: VehicleEditInput }) =>
      vehicleService.updateVehicle(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteVehicle() {
  const invalidate = useInvalidateVehicleQueries();

  return useMutation({
    mutationFn: (vehicleId: string) => vehicleService.deleteVehicle(vehicleId),
    onSuccess: invalidate,
  });
}

