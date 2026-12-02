import type {
  Charger,
  ChargingStation,
  StationOperatingHours,
  StationStatus,
} from '@/features/owner-portal/stations/types/station.types';
import type { ConnectorType } from '@/features/owner-portal/vehicles/types/vehicle.types';

interface StationSeedInput {
  stationId: string;
  name: string;
  operator: string;
  address: string;
  city: string;
  locality: string;
  latitude: number;
  longitude: number;
  description: string;
  operationalStatusOverride?: StationStatus;
  acPerKwhInr?: number;
  dcPerKwhInr?: number;
  amenities: string[];
  operatingHours: StationOperatingHours;
  lastUpdated: string;
  rating?: number;
  chargers: Charger[];
}

function buildDemoStation(seed: StationSeedInput): ChargingStation {
  const chargerCount = seed.chargers.length;
  const availableChargerCount = seed.chargers.filter(
    (c) => c.status === 'Available',
  ).length;
  const maxPowerKw = seed.chargers.reduce(
    (max, c) => (c.powerKw > max ? c.powerKw : max),
    0,
  );
  const connectorTypes = Array.from(
    new Set(seed.chargers.map((c) => c.connectorType)),
  ) as ConnectorType[];

  const prices = [seed.acPerKwhInr, seed.dcPerKwhInr].filter(
    (price): price is number => price !== undefined,
  );
  const startingPerKwhInr = prices.length > 0 ? Math.min(...prices) : 0;

  let operationalStatus: StationStatus;
  if (seed.operationalStatusOverride) {
    operationalStatus = seed.operationalStatusOverride;
  } else if (availableChargerCount > 0) {
    operationalStatus = 'Available';
  } else if (seed.chargers.some((c) => c.status === 'Occupied')) {
    operationalStatus = 'Occupied';
  } else if (seed.chargers.some((c) => c.status === 'Maintenance')) {
    operationalStatus = 'Maintenance';
  } else {
    operationalStatus = 'Offline';
  }

  return {
    stationId: seed.stationId,
    name: seed.name,
    operator: seed.operator,
    address: seed.address,
    city: seed.city,
    locality: seed.locality,
    latitude: seed.latitude,
    longitude: seed.longitude,
    description: seed.description,
    operationalStatus,
    chargerCount,
    availableChargerCount,
    maxPowerKw,
    connectorTypes,
    pricing: {
      acPerKwhInr: seed.acPerKwhInr,
      dcPerKwhInr: seed.dcPerKwhInr,
      startingPerKwhInr,
    },
    amenities: seed.amenities,
    operatingHours: seed.operatingHours,
    lastUpdated: seed.lastUpdated,
    rating: seed.rating,
    chargers: seed.chargers,
    isDemo: true,
  };
}

/**
 * Fictional demonstration charging stations across Indian cities.
 * Strictly demo data — not real operational locations or live telemetry.
 */
export const DEMO_CHARGING_STATIONS: readonly ChargingStation[] = [
  buildDemoStation({
    stationId: 'STN-GUR-001',
    name: 'CyberHub GreenGrid Plaza (Demo)',
    operator: 'EVSafeDemo Grid',
    address: 'Plot 14, DLF Cyber City Phase II',
    city: 'Gurgaon',
    locality: 'DLF Cyber City',
    latitude: 28.495,
    longitude: 77.089,
    description:
      'Fictional urban fast-charging plaza designed for high-turnover commuter and fleet charging.',
    acPerKwhInr: 15,
    dcPerKwhInr: 22,
    amenities: ['Parking', 'Wi-Fi', 'Cafeteria', 'Restrooms', 'CCTV', '24/7 Access'],
    operatingHours: { mode: '24_7', label: 'Open 24/7' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.7,
    chargers: [
      {
        chargerId: 'GUR-001-C1',
        chargerName: 'Bay 01 · UltraFast',
        chargerType: 'DC',
        powerKw: 120,
        connectorType: 'CCS2',
        status: 'Available',
      },
      {
        chargerId: 'GUR-001-C2',
        chargerName: 'Bay 02 · Fast DC',
        chargerType: 'DC',
        powerKw: 60,
        connectorType: 'CCS2',
        status: 'Occupied',
      },
      {
        chargerId: 'GUR-001-C3',
        chargerName: 'Bay 03 · AC Pillar',
        chargerType: 'AC',
        powerKw: 22,
        connectorType: 'Type 2',
        status: 'Available',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-GUR-002',
    name: 'Golf Course Road EV Hub (Demo)',
    operator: 'NorthGrid Mobility (Demo)',
    address: 'Sector 54 Metro Corridor, Golf Course Road',
    city: 'Gurgaon',
    locality: 'Sector 54',
    latitude: 28.442,
    longitude: 77.104,
    description:
      'Fictional multi-standard station serving commuter sedans, SUVs, and fleet vehicles.',
    acPerKwhInr: 16,
    dcPerKwhInr: 24,
    amenities: ['Parking', 'Waiting Area', 'CCTV', 'Restrooms'],
    operatingHours: { mode: 'scheduled', label: '06:00 – 23:00 Daily' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.5,
    chargers: [
      {
        chargerId: 'GUR-002-C1',
        chargerName: 'Bay 01 · DC Dual',
        chargerType: 'DC',
        powerKw: 50,
        connectorType: 'CCS2',
        status: 'Occupied',
      },
      {
        chargerId: 'GUR-002-C2',
        chargerName: 'Bay 02 · CHAdeMO',
        chargerType: 'DC',
        powerKw: 50,
        connectorType: 'CHAdeMO',
        status: 'Available',
      },
      {
        chargerId: 'GUR-002-C3',
        chargerName: 'Bay 03 · AC Type 2',
        chargerType: 'AC',
        powerKw: 11,
        connectorType: 'Type 2',
        status: 'Occupied',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-DEL-003',
    name: 'Connaught Civic Charging Bay (Demo)',
    operator: 'CapitalCharge Demo',
    address: 'Block B Outer Circle, Connaught Place',
    city: 'Delhi',
    locality: 'Connaught Place',
    latitude: 28.632,
    longitude: 77.219,
    description:
      'Fictional central-district charging bay with mixed AC and DC outlets.',
    acPerKwhInr: 14,
    dcPerKwhInr: 20,
    amenities: ['Parking', 'CCTV', '24/7 Access', 'Wi-Fi'],
    operatingHours: { mode: '24_7', label: 'Open 24/7' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.6,
    chargers: [
      {
        chargerId: 'DEL-003-C1',
        chargerName: 'Unit A1 · DC',
        chargerType: 'DC',
        powerKw: 60,
        connectorType: 'CCS2',
        status: 'Available',
      },
      {
        chargerId: 'DEL-003-C2',
        chargerName: 'Unit A2 · Bharat AC',
        chargerType: 'AC',
        powerKw: 10,
        connectorType: 'Bharat AC001',
        status: 'Available',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-DEL-004',
    name: 'Saket District Power Station (Demo)',
    operator: 'CapitalCharge Demo',
    address: 'Press Enclave Marg, Saket District Centre',
    city: 'Delhi',
    locality: 'Saket',
    latitude: 28.528,
    longitude: 77.219,
    description:
      'Fictional shopping-district charging point supporting DC fast and AC destination charging.',
    acPerKwhInr: 16,
    dcPerKwhInr: 23,
    amenities: ['Parking', 'Cafeteria', 'Restrooms', 'Waiting Area', 'CCTV'],
    operatingHours: { mode: 'scheduled', label: '07:00 – 22:30 Daily' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.4,
    chargers: [
      {
        chargerId: 'DEL-004-C1',
        chargerName: 'Bay 01 · CCS2',
        chargerType: 'DC',
        powerKw: 50,
        connectorType: 'CCS2',
        status: 'Occupied',
      },
      {
        chargerId: 'DEL-004-C2',
        chargerName: 'Bay 02 · CCS2',
        chargerType: 'DC',
        powerKw: 50,
        connectorType: 'CCS2',
        status: 'Occupied',
      },
      {
        chargerId: 'DEL-004-C3',
        chargerName: 'Bay 03 · Type 2',
        chargerType: 'AC',
        powerKw: 22,
        connectorType: 'Type 2',
        status: 'Occupied',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-MUM-005',
    name: 'Bandra West GreenGrid Hub (Demo)',
    operator: 'EVSafeDemo Grid',
    address: 'Link Road Commercial Annex, Bandra West',
    city: 'Mumbai',
    locality: 'Bandra West',
    latitude: 19.06,
    longitude: 72.836,
    description:
      'Fictional coastal high-capacity charging station with CCS2 and Type 2 bays.',
    acPerKwhInr: 16,
    dcPerKwhInr: 21,
    amenities: ['Parking', 'Cafeteria', 'Wi-Fi', 'Restrooms', 'CCTV', '24/7 Access'],
    operatingHours: { mode: '24_7', label: 'Open 24/7' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.8,
    chargers: [
      {
        chargerId: 'MUM-005-C1',
        chargerName: 'Bay 01 · 150kW Ultra',
        chargerType: 'DC',
        powerKw: 150,
        connectorType: 'CCS2',
        status: 'Available',
      },
      {
        chargerId: 'MUM-005-C2',
        chargerName: 'Bay 02 · 60kW Fast',
        chargerType: 'DC',
        powerKw: 60,
        connectorType: 'CCS2',
        status: 'Available',
      },
      {
        chargerId: 'MUM-005-C3',
        chargerName: 'Bay 03 · Type 2',
        chargerType: 'AC',
        powerKw: 22,
        connectorType: 'Type 2',
        status: 'Available',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-MUM-006',
    name: 'Lower Parel Metro Charge Point (Demo)',
    operator: 'WestCoast EV Demo',
    address: 'Senapati Bapat Marg, Lower Parel',
    city: 'Mumbai',
    locality: 'Lower Parel',
    latitude: 19.001,
    longitude: 72.829,
    description:
      'Fictional office-corridor depot supporting CCS2 and Bharat DC001 connectors.',
    dcPerKwhInr: 19,
    amenities: ['Parking', 'CCTV', 'Waiting Area'],
    operatingHours: { mode: 'scheduled', label: '06:00 – 23:30 Daily' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.3,
    chargers: [
      {
        chargerId: 'MUM-006-C1',
        chargerName: 'Bay 01 · CCS2',
        chargerType: 'DC',
        powerKw: 50,
        connectorType: 'CCS2',
        status: 'Available',
      },
      {
        chargerId: 'MUM-006-C2',
        chargerName: 'Bay 02 · Bharat DC',
        chargerType: 'DC',
        powerKw: 15,
        connectorType: 'Bharat DC001',
        status: 'Available',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-MUM-007',
    name: 'Powai TechPark FastBay (Demo)',
    operator: 'WestCoast EV Demo',
    address: 'Central Avenue, Hiranandani Gardens, Powai',
    city: 'Mumbai',
    locality: 'Powai',
    latitude: 19.119,
    longitude: 72.905,
    description:
      'Fictional technology-campus charging annex currently undergoing scheduled maintenance.',
    operationalStatusOverride: 'Maintenance',
    acPerKwhInr: 15,
    dcPerKwhInr: 22,
    amenities: ['Parking', 'CCTV', 'Restrooms'],
    operatingHours: {
      mode: 'limited',
      label: 'Limited · 09:00 – 18:00 (Scheduled Check)',
    },
    lastUpdated: 'Demo snapshot · Static',
    chargers: [
      {
        chargerId: 'MUM-007-C1',
        chargerName: 'Bay 01 · CCS2',
        chargerType: 'DC',
        powerKw: 60,
        connectorType: 'CCS2',
        status: 'Maintenance',
      },
      {
        chargerId: 'MUM-007-C2',
        chargerName: 'Bay 02 · Type 2',
        chargerType: 'AC',
        powerKw: 22,
        connectorType: 'Type 2',
        status: 'Maintenance',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-BLR-008',
    name: 'Indiranagar 100ft EV Lounge (Demo)',
    operator: 'DeccanCharge Demo',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar',
    city: 'Bengaluru',
    locality: 'Indiranagar',
    latitude: 12.978,
    longitude: 77.64,
    description:
      'Fictional urban fast-charge lounge with ultra-fast DC and AC destination ports.',
    acPerKwhInr: 14,
    dcPerKwhInr: 20,
    amenities: ['Parking', 'Cafeteria', 'Wi-Fi', 'Restrooms', 'Waiting Area', '24/7 Access'],
    operatingHours: { mode: '24_7', label: 'Open 24/7' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.9,
    chargers: [
      {
        chargerId: 'BLR-008-C1',
        chargerName: 'Bay 01 · 180kW Hyper',
        chargerType: 'DC',
        powerKw: 180,
        connectorType: 'CCS2',
        status: 'Available',
      },
      {
        chargerId: 'BLR-008-C2',
        chargerName: 'Bay 02 · 60kW DC',
        chargerType: 'DC',
        powerKw: 60,
        connectorType: 'CCS2',
        status: 'Occupied',
      },
      {
        chargerId: 'BLR-008-C3',
        chargerName: 'Bay 03 · Type 2',
        chargerType: 'AC',
        powerKw: 22,
        connectorType: 'Type 2',
        status: 'Available',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-BLR-009',
    name: 'Whitefield ITPL Grid Hub (Demo)',
    operator: 'DeccanCharge Demo',
    address: 'ITPL Main Road, Whitefield',
    city: 'Bengaluru',
    locality: 'Whitefield',
    latitude: 12.985,
    longitude: 77.736,
    description:
      'Fictional IT corridor station supporting CCS2, GB/T, and Type 2 fleet vehicles.',
    acPerKwhInr: 15,
    dcPerKwhInr: 23,
    amenities: ['Parking', 'CCTV', 'Wi-Fi', '24/7 Access'],
    operatingHours: { mode: '24_7', label: 'Open 24/7' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.6,
    chargers: [
      {
        chargerId: 'BLR-009-C1',
        chargerName: 'Bay 01 · CCS2',
        chargerType: 'DC',
        powerKw: 90,
        connectorType: 'CCS2',
        status: 'Available',
      },
      {
        chargerId: 'BLR-009-C2',
        chargerName: 'Bay 02 · GB/T Fleet',
        chargerType: 'DC',
        powerKw: 60,
        connectorType: 'GB/T',
        status: 'Available',
      },
      {
        chargerId: 'BLR-009-C3',
        chargerName: 'Bay 03 · Type 2',
        chargerType: 'AC',
        powerKw: 11,
        connectorType: 'Type 2',
        status: 'Available',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-BLR-010',
    name: 'Koramangala Civic AC Point (Demo)',
    operator: 'DeccanCharge Demo',
    address: '80 Feet Road, 4th Block, Koramangala',
    city: 'Bengaluru',
    locality: 'Koramangala',
    latitude: 12.934,
    longitude: 77.624,
    description:
      'Fictional neighborhood AC charging hub for two-wheelers and commuter cars.',
    acPerKwhInr: 13,
    amenities: ['Parking', 'CCTV', 'Restrooms'],
    operatingHours: { mode: 'scheduled', label: '06:00 – 22:00 Daily' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.2,
    chargers: [
      {
        chargerId: 'BLR-010-C1',
        chargerName: 'Bay 01 · Type 2',
        chargerType: 'AC',
        powerKw: 22,
        connectorType: 'Type 2',
        status: 'Available',
      },
      {
        chargerId: 'BLR-010-C2',
        chargerName: 'Bay 02 · Bharat AC',
        chargerType: 'AC',
        powerKw: 10,
        connectorType: 'Bharat AC001',
        status: 'Available',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-PUN-011',
    name: 'Hinjewadi Phase 2 Energy Park (Demo)',
    operator: 'Sahyadri EV Demo',
    address: 'Rajiv Gandhi Infotech Park, Hinjewadi Phase II',
    city: 'Pune',
    locality: 'Hinjewadi',
    latitude: 18.591,
    longitude: 73.738,
    description:
      'Fictional high-power commuter hub with 120 kW CCS2 and Type 2 units.',
    acPerKwhInr: 14,
    dcPerKwhInr: 21,
    amenities: ['Parking', 'Cafeteria', 'Wi-Fi', 'CCTV', '24/7 Access'],
    operatingHours: { mode: '24_7', label: 'Open 24/7' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.7,
    chargers: [
      {
        chargerId: 'PUN-011-C1',
        chargerName: 'Bay 01 · 120kW DC',
        chargerType: 'DC',
        powerKw: 120,
        connectorType: 'CCS2',
        status: 'Available',
      },
      {
        chargerId: 'PUN-011-C2',
        chargerName: 'Bay 02 · Type 2',
        chargerType: 'AC',
        powerKw: 22,
        connectorType: 'Type 2',
        status: 'Occupied',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-PUN-012',
    name: 'Koregaon Park Boulevard Depot (Demo)',
    operator: 'Sahyadri EV Demo',
    address: 'Lane 7, Koregaon Park',
    city: 'Pune',
    locality: 'Koregaon Park',
    latitude: 18.536,
    longitude: 73.893,
    description:
      'Fictional boutique charging depot currently offline for demo gateway inspection.',
    operationalStatusOverride: 'Offline',
    acPerKwhInr: 15,
    dcPerKwhInr: 22,
    amenities: ['Parking', 'Waiting Area', 'CCTV'],
    operatingHours: { mode: 'limited', label: 'Temporarily Offline (Demo)' },
    lastUpdated: 'Demo snapshot · Static',
    chargers: [
      {
        chargerId: 'PUN-012-C1',
        chargerName: 'Bay 01 · CCS2',
        chargerType: 'DC',
        powerKw: 50,
        connectorType: 'CCS2',
        status: 'Offline',
      },
      {
        chargerId: 'PUN-012-C2',
        chargerName: 'Bay 02 · Type 2',
        chargerType: 'AC',
        powerKw: 22,
        connectorType: 'Type 2',
        status: 'Offline',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-JAI-013',
    name: 'Malviya Nagar Solar Charge Hub (Demo)',
    operator: 'Rajasthan EV Demo',
    address: 'Jawahar Lal Nehru Marg, Malviya Nagar',
    city: 'Jaipur',
    locality: 'Malviya Nagar',
    latitude: 26.854,
    longitude: 75.815,
    description:
      'Fictional solar-canopy DC fast charging site along JLN Marg.',
    acPerKwhInr: 13,
    dcPerKwhInr: 19,
    amenities: ['Parking', 'Waiting Area', 'Restrooms', 'CCTV', '24/7 Access'],
    operatingHours: { mode: '24_7', label: 'Open 24/7' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.5,
    chargers: [
      {
        chargerId: 'JAI-013-C1',
        chargerName: 'Bay 01 · CCS2',
        chargerType: 'DC',
        powerKw: 60,
        connectorType: 'CCS2',
        status: 'Available',
      },
      {
        chargerId: 'JAI-013-C2',
        chargerName: 'Bay 02 · CHAdeMO',
        chargerType: 'DC',
        powerKw: 50,
        connectorType: 'CHAdeMO',
        status: 'Available',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-CHD-014',
    name: 'Sector 17 Plaza EV Terminal (Demo)',
    operator: 'TriCity EV Demo',
    address: 'Bank Square Commercial Lot, Sector 17',
    city: 'Chandigarh',
    locality: 'Sector 17',
    latitude: 30.74,
    longitude: 76.782,
    description:
      'Fictional civic plaza charging terminal supporting CCS2 and Type 2 connectors.',
    acPerKwhInr: 14,
    dcPerKwhInr: 20,
    amenities: ['Parking', 'Restrooms', 'Cafeteria', 'CCTV', '24/7 Access'],
    operatingHours: { mode: '24_7', label: 'Open 24/7' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.6,
    chargers: [
      {
        chargerId: 'CHD-014-C1',
        chargerName: 'Bay 01 · 60kW DC',
        chargerType: 'DC',
        powerKw: 60,
        connectorType: 'CCS2',
        status: 'Available',
      },
      {
        chargerId: 'CHD-014-C2',
        chargerName: 'Bay 02 · Type 2',
        chargerType: 'AC',
        powerKw: 22,
        connectorType: 'Type 2',
        status: 'Available',
      },
    ],
  }),
  buildDemoStation({
    stationId: 'STN-CHD-015',
    name: 'IT Park Corridor Bharat Depot (Demo)',
    operator: 'TriCity EV Demo',
    address: 'Rajiv Gandhi Chandigarh Technology Park',
    city: 'Chandigarh',
    locality: 'IT Park',
    latitude: 30.728,
    longitude: 76.842,
    description:
      'Fictional fleet-oriented depot featuring Bharat DC001 and GB/T fast bays.',
    dcPerKwhInr: 17,
    amenities: ['Parking', 'CCTV', 'Waiting Area'],
    operatingHours: { mode: 'scheduled', label: '07:00 – 22:00 Daily' },
    lastUpdated: 'Demo snapshot · Static',
    rating: 4.1,
    chargers: [
      {
        chargerId: 'CHD-015-C1',
        chargerName: 'Bay 01 · Bharat DC',
        chargerType: 'DC',
        powerKw: 15,
        connectorType: 'Bharat DC001',
        status: 'Available',
      },
      {
        chargerId: 'CHD-015-C2',
        chargerName: 'Bay 02 · GB/T DC',
        chargerType: 'DC',
        powerKw: 60,
        connectorType: 'GB/T',
        status: 'Occupied',
      },
    ],
  }),
];

