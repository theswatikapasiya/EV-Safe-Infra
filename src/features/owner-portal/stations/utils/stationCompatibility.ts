import type {
  ChargingStation,
  CompatibilityResult,
} from '@/features/owner-portal/stations/types/station.types';
import type { Vehicle } from '@/features/owner-portal/vehicles/types/vehicle.types';

export function evaluateStationCompatibility(
  station: ChargingStation,
  vehicle: Vehicle | null,
): CompatibilityResult | null {
  if (!vehicle) {
    return null;
  }

  const targetConnector = vehicle.technicalSpecs.connectorType;
  const matchingChargers = station.chargers.filter(
    (charger) => charger.connectorType === targetConnector,
  );
  const availableMatching = matchingChargers.filter(
    (charger) => charger.status === 'Available',
  );
  const vehicleVerified = vehicle.verificationStatus === 'verified';

  const verificationSuffix = vehicleVerified
    ? ''
    : ' (Vehicle unverified: compatibility preview only; cannot initiate sessions.)';

  if (matchingChargers.length === 0) {
    return {
      status: 'incompatible',
      label: 'No compatible connector',
      matchingChargersCount: 0,
      availableMatchingChargersCount: 0,
      vehicleVerified,
      note: `Requires ${targetConnector}; this station provides ${station.connectorTypes.join(', ')}.${verificationSuffix}`,
    };
  }

  if (
    availableMatching.length > 0 &&
    station.operationalStatus !== 'Offline' &&
    station.operationalStatus !== 'Maintenance'
  ) {
    return {
      status: 'compatible',
      label: 'Compatible',
      matchingChargersCount: matchingChargers.length,
      availableMatchingChargersCount: availableMatching.length,
      vehicleVerified,
      note: `${availableMatching.length} of ${matchingChargers.length} ${targetConnector} charger(s) available in demo data.${verificationSuffix}`,
    };
  }

  return {
    status: 'partial',
    label: 'Partially compatible',
    matchingChargersCount: matchingChargers.length,
    availableMatchingChargersCount: 0,
    vehicleVerified,
    note: `Has ${matchingChargers.length} ${targetConnector} charger(s), but none are marked Available in the current demo snapshot.${verificationSuffix}`,
  };
}

