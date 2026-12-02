from datetime import UTC, datetime
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.database.models.station import (
    Charger,
    ChargerStatus,
    ChargerType,
    ChargingStation,
    OperatorStationAssignment,
)
from app.database.models.user import AccountStatus, User, UserRole
from app.database.models.vehicle import Vehicle, VehicleVerificationStatus
from app.database.session import dispose_database, get_session_factory, init_database

DEMO_STATIONS_SEED = [
    {
        "id": "STN-GUR-001",
        "name": "CyberHub GreenGrid Plaza (Demo)",
        "operator": "EVSafeDemo Grid",
        "address": "Plot 14, DLF Cyber City Phase II",
        "city": "Gurgaon",
        "locality": "DLF Cyber City",
        "latitude": 28.495,
        "longitude": 77.089,
        "description": "Fictional urban fast-charging plaza designed for high-turnover commuter and fleet charging.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "24_7",
        "operating_hours_label": "Open 24/7",
        "ac_price_per_kwh": Decimal("15.00"),
        "dc_price_per_kwh": Decimal("22.00"),
        "amenities": ["Parking", "Wi-Fi", "Cafeteria", "Restrooms", "CCTV", "24/7 Access"],
        "rating": 4.7,
        "chargers": [
            ("GUR-001-C1", "Bay 01 · UltraFast", ChargerType.DC, Decimal("120.00"), "CCS2", ChargerStatus.AVAILABLE),
            ("GUR-001-C2", "Bay 02 · Fast DC", ChargerType.DC, Decimal("60.00"), "CCS2", ChargerStatus.OCCUPIED),
            ("GUR-001-C3", "Bay 03 · AC Pillar", ChargerType.AC, Decimal("22.00"), "Type 2", ChargerStatus.AVAILABLE),
        ],
    },
    {
        "id": "STN-GUR-002",
        "name": "Golf Course Road EV Hub (Demo)",
        "operator": "NorthGrid Mobility (Demo)",
        "address": "Sector 54 Metro Corridor, Golf Course Road",
        "city": "Gurgaon",
        "locality": "Sector 54",
        "latitude": 28.442,
        "longitude": 77.104,
        "description": "Fictional multi-standard station serving commuter sedans, SUVs, and fleet vehicles.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "scheduled",
        "operating_hours_label": "06:00 – 23:00 Daily",
        "ac_price_per_kwh": Decimal("16.00"),
        "dc_price_per_kwh": Decimal("24.00"),
        "amenities": ["Parking", "Waiting Area", "CCTV", "Restrooms"],
        "rating": 4.5,
        "chargers": [
            ("GUR-002-C1", "Bay 01 · DC Dual", ChargerType.DC, Decimal("50.00"), "CCS2", ChargerStatus.OCCUPIED),
            ("GUR-002-C2", "Bay 02 · CHAdeMO", ChargerType.DC, Decimal("50.00"), "CHAdeMO", ChargerStatus.AVAILABLE),
            ("GUR-002-C3", "Bay 03 · AC Type 2", ChargerType.AC, Decimal("11.00"), "Type 2", ChargerStatus.OCCUPIED),
        ],
    },
    {
        "id": "STN-DEL-003",
        "name": "Connaught Civic Charging Bay (Demo)",
        "operator": "CapitalCharge Demo",
        "address": "Block B Outer Circle, Connaught Place",
        "city": "Delhi",
        "locality": "Connaught Place",
        "latitude": 28.632,
        "longitude": 77.219,
        "description": "Fictional central-district charging bay with mixed AC and DC outlets.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "24_7",
        "operating_hours_label": "Open 24/7",
        "ac_price_per_kwh": Decimal("14.00"),
        "dc_price_per_kwh": Decimal("20.00"),
        "amenities": ["Parking", "CCTV", "24/7 Access", "Wi-Fi"],
        "rating": 4.6,
        "chargers": [
            ("DEL-003-C1", "Unit A1 · DC", ChargerType.DC, Decimal("60.00"), "CCS2", ChargerStatus.AVAILABLE),
            ("DEL-003-C2", "Unit A2 · Bharat AC", ChargerType.AC, Decimal("10.00"), "Bharat AC001", ChargerStatus.AVAILABLE),
        ],
    },
    {
        "id": "STN-DEL-004",
        "name": "Saket District Power Station (Demo)",
        "operator": "CapitalCharge Demo",
        "address": "Press Enclave Marg, Saket District Centre",
        "city": "Delhi",
        "locality": "Saket",
        "latitude": 28.528,
        "longitude": 77.219,
        "description": "Fictional shopping-district charging point supporting DC fast and AC destination charging.",
        "operational_status": ChargerStatus.OCCUPIED,
        "operating_hours_mode": "scheduled",
        "operating_hours_label": "07:00 – 22:30 Daily",
        "ac_price_per_kwh": Decimal("16.00"),
        "dc_price_per_kwh": Decimal("23.00"),
        "amenities": ["Parking", "Cafeteria", "Restrooms", "Waiting Area", "CCTV"],
        "rating": 4.4,
        "chargers": [
            ("DEL-004-C1", "Bay 01 · CCS2", ChargerType.DC, Decimal("50.00"), "CCS2", ChargerStatus.OCCUPIED),
            ("DEL-004-C2", "Bay 02 · CCS2", ChargerType.DC, Decimal("50.00"), "CCS2", ChargerStatus.OCCUPIED),
            ("DEL-004-C3", "Bay 03 · Type 2", ChargerType.AC, Decimal("22.00"), "Type 2", ChargerStatus.OCCUPIED),
        ],
    },
    {
        "id": "STN-MUM-005",
        "name": "Bandra West GreenGrid Hub (Demo)",
        "operator": "EVSafeDemo Grid",
        "address": "Link Road Commercial Annex, Bandra West",
        "city": "Mumbai",
        "locality": "Bandra West",
        "latitude": 19.06,
        "longitude": 72.836,
        "description": "Fictional coastal high-capacity charging station with CCS2 and Type 2 bays.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "24_7",
        "operating_hours_label": "Open 24/7",
        "ac_price_per_kwh": Decimal("16.00"),
        "dc_price_per_kwh": Decimal("21.00"),
        "amenities": ["Parking", "Cafeteria", "Wi-Fi", "Restrooms", "CCTV", "24/7 Access"],
        "rating": 4.8,
        "chargers": [
            ("MUM-005-C1", "Bay 01 · 150kW Ultra", ChargerType.DC, Decimal("150.00"), "CCS2", ChargerStatus.AVAILABLE),
            ("MUM-005-C2", "Bay 02 · 60kW Fast", ChargerType.DC, Decimal("60.00"), "CCS2", ChargerStatus.AVAILABLE),
            ("MUM-005-C3", "Bay 03 · Type 2", ChargerType.AC, Decimal("22.00"), "Type 2", ChargerStatus.AVAILABLE),
        ],
    },
    {
        "id": "STN-MUM-006",
        "name": "Lower Parel Metro Charge Point (Demo)",
        "operator": "WestCoast EV Demo",
        "address": "Senapati Bapat Marg, Lower Parel",
        "city": "Mumbai",
        "locality": "Lower Parel",
        "latitude": 19.001,
        "longitude": 72.829,
        "description": "Fictional office-corridor depot supporting CCS2 and Bharat DC001 connectors.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "scheduled",
        "operating_hours_label": "06:00 – 23:30 Daily",
        "ac_price_per_kwh": None,
        "dc_price_per_kwh": Decimal("19.00"),
        "amenities": ["Parking", "CCTV", "Waiting Area"],
        "rating": 4.3,
        "chargers": [
            ("MUM-006-C1", "Bay 01 · CCS2", ChargerType.DC, Decimal("50.00"), "CCS2", ChargerStatus.AVAILABLE),
            ("MUM-006-C2", "Bay 02 · Bharat DC", ChargerType.DC, Decimal("15.00"), "Bharat DC001", ChargerStatus.AVAILABLE),
        ],
    },
    {
        "id": "STN-MUM-007",
        "name": "Powai TechPark FastBay (Demo)",
        "operator": "WestCoast EV Demo",
        "address": "Central Avenue, Hiranandani Gardens, Powai",
        "city": "Mumbai",
        "locality": "Powai",
        "latitude": 19.119,
        "longitude": 72.905,
        "description": "Fictional technology-campus charging annex undergoing scheduled maintenance.",
        "operational_status": ChargerStatus.MAINTENANCE,
        "operating_hours_mode": "limited",
        "operating_hours_label": "Limited · 09:00 – 18:00 (Scheduled Check)",
        "ac_price_per_kwh": Decimal("15.00"),
        "dc_price_per_kwh": Decimal("22.00"),
        "amenities": ["Parking", "CCTV", "Restrooms"],
        "rating": None,
        "chargers": [
            ("MUM-007-C1", "Bay 01 · CCS2", ChargerType.DC, Decimal("60.00"), "CCS2", ChargerStatus.MAINTENANCE),
            ("MUM-007-C2", "Bay 02 · Type 2", ChargerType.AC, Decimal("22.00"), "Type 2", ChargerStatus.MAINTENANCE),
        ],
    },
    {
        "id": "STN-BLR-008",
        "name": "Indiranagar 100ft EV Lounge (Demo)",
        "operator": "DeccanCharge Demo",
        "address": "100 Feet Road, HAL 2nd Stage, Indiranagar",
        "city": "Bengaluru",
        "locality": "Indiranagar",
        "latitude": 12.978,
        "longitude": 77.64,
        "description": "Fictional urban fast-charge lounge with ultra-fast DC and AC destination ports.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "24_7",
        "operating_hours_label": "Open 24/7",
        "ac_price_per_kwh": Decimal("14.00"),
        "dc_price_per_kwh": Decimal("20.00"),
        "amenities": ["Parking", "Cafeteria", "Wi-Fi", "Restrooms", "Waiting Area", "24/7 Access"],
        "rating": 4.9,
        "chargers": [
            ("BLR-008-C1", "Bay 01 · 180kW Hyper", ChargerType.DC, Decimal("180.00"), "CCS2", ChargerStatus.AVAILABLE),
            ("BLR-008-C2", "Bay 02 · 60kW DC", ChargerType.DC, Decimal("60.00"), "CCS2", ChargerStatus.OCCUPIED),
            ("BLR-008-C3", "Bay 03 · Type 2", ChargerType.AC, Decimal("22.00"), "Type 2", ChargerStatus.AVAILABLE),
        ],
    },
    {
        "id": "STN-BLR-009",
        "name": "Whitefield ITPL Grid Hub (Demo)",
        "operator": "DeccanCharge Demo",
        "address": "ITPL Main Road, Whitefield",
        "city": "Bengaluru",
        "locality": "Whitefield",
        "latitude": 12.985,
        "longitude": 77.736,
        "description": "Fictional IT corridor station supporting CCS2, GB/T, and Type 2 fleet vehicles.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "24_7",
        "operating_hours_label": "Open 24/7",
        "ac_price_per_kwh": Decimal("15.00"),
        "dc_price_per_kwh": Decimal("23.00"),
        "amenities": ["Parking", "CCTV", "Wi-Fi", "24/7 Access"],
        "rating": 4.6,
        "chargers": [
            ("BLR-009-C1", "Bay 01 · CCS2", ChargerType.DC, Decimal("90.00"), "CCS2", ChargerStatus.AVAILABLE),
            ("BLR-009-C2", "Bay 02 · GB/T Fleet", ChargerType.DC, Decimal("60.00"), "GB/T", ChargerStatus.AVAILABLE),
            ("BLR-009-C3", "Bay 03 · Type 2", ChargerType.AC, Decimal("11.00"), "Type 2", ChargerStatus.AVAILABLE),
        ],
    },
    {
        "id": "STN-BLR-010",
        "name": "Koramangala Civic AC Point (Demo)",
        "operator": "DeccanCharge Demo",
        "address": "80 Feet Road, 4th Block, Koramangala",
        "city": "Bengaluru",
        "locality": "Koramangala",
        "latitude": 12.934,
        "longitude": 77.624,
        "description": "Fictional neighborhood AC charging hub for two-wheelers and commuter cars.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "scheduled",
        "operating_hours_label": "06:00 – 22:00 Daily",
        "ac_price_per_kwh": Decimal("13.00"),
        "dc_price_per_kwh": None,
        "amenities": ["Parking", "CCTV", "Restrooms"],
        "rating": 4.2,
        "chargers": [
            ("BLR-010-C1", "Bay 01 · Type 2", ChargerType.AC, Decimal("22.00"), "Type 2", ChargerStatus.AVAILABLE),
            ("BLR-010-C2", "Bay 02 · Bharat AC", ChargerType.AC, Decimal("10.00"), "Bharat AC001", ChargerStatus.AVAILABLE),
        ],
    },
    {
        "id": "STN-PUN-011",
        "name": "Hinjewadi Phase 2 Energy Park (Demo)",
        "operator": "Sahyadri EV Demo",
        "address": "Rajiv Gandhi Infotech Park, Hinjewadi Phase II",
        "city": "Pune",
        "locality": "Hinjewadi",
        "latitude": 18.591,
        "longitude": 73.738,
        "description": "Fictional high-power commuter hub with 120 kW CCS2 and Type 2 units.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "24_7",
        "operating_hours_label": "Open 24/7",
        "ac_price_per_kwh": Decimal("14.00"),
        "dc_price_per_kwh": Decimal("21.00"),
        "amenities": ["Parking", "Cafeteria", "Wi-Fi", "CCTV", "24/7 Access"],
        "rating": 4.7,
        "chargers": [
            ("PUN-011-C1", "Bay 01 · 120kW DC", ChargerType.DC, Decimal("120.00"), "CCS2", ChargerStatus.AVAILABLE),
            ("PUN-011-C2", "Bay 02 · Type 2", ChargerType.AC, Decimal("22.00"), "Type 2", ChargerStatus.OCCUPIED),
        ],
    },
    {
        "id": "STN-PUN-012",
        "name": "Koregaon Park Boulevard Depot (Demo)",
        "operator": "Sahyadri EV Demo",
        "address": "Lane 7, Koregaon Park",
        "city": "Pune",
        "locality": "Koregaon Park",
        "latitude": 18.536,
        "longitude": 73.893,
        "description": "Fictional boutique charging depot currently offline for demo gateway inspection.",
        "operational_status": ChargerStatus.OFFLINE,
        "operating_hours_mode": "limited",
        "operating_hours_label": "Temporarily Offline (Demo)",
        "ac_price_per_kwh": Decimal("15.00"),
        "dc_price_per_kwh": Decimal("22.00"),
        "amenities": ["Parking", "Waiting Area", "CCTV"],
        "rating": None,
        "chargers": [
            ("PUN-012-C1", "Bay 01 · CCS2", ChargerType.DC, Decimal("50.00"), "CCS2", ChargerStatus.OFFLINE),
            ("PUN-012-C2", "Bay 02 · Type 2", ChargerType.AC, Decimal("22.00"), "Type 2", ChargerStatus.OFFLINE),
        ],
    },
    {
        "id": "STN-JAI-013",
        "name": "Malviya Nagar Solar Charge Hub (Demo)",
        "operator": "Rajasthan EV Demo",
        "address": "Jawahar Lal Nehru Marg, Malviya Nagar",
        "city": "Jaipur",
        "locality": "Malviya Nagar",
        "latitude": 26.854,
        "longitude": 75.815,
        "description": "Fictional solar-canopy DC fast charging site along JLN Marg.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "24_7",
        "operating_hours_label": "Open 24/7",
        "ac_price_per_kwh": Decimal("13.00"),
        "dc_price_per_kwh": Decimal("19.00"),
        "amenities": ["Parking", "Waiting Area", "Restrooms", "CCTV", "24/7 Access"],
        "rating": 4.5,
        "chargers": [
            ("JAI-013-C1", "Bay 01 · CCS2", ChargerType.DC, Decimal("60.00"), "CCS2", ChargerStatus.AVAILABLE),
            ("JAI-013-C2", "Bay 02 · CHAdeMO", ChargerType.DC, Decimal("50.00"), "CHAdeMO", ChargerStatus.AVAILABLE),
        ],
    },
    {
        "id": "STN-CHD-014",
        "name": "Sector 17 Plaza EV Terminal (Demo)",
        "operator": "TriCity EV Demo",
        "address": "Bank Square Commercial Lot, Sector 17",
        "city": "Chandigarh",
        "locality": "Sector 17",
        "latitude": 30.74,
        "longitude": 76.782,
        "description": "Fictional civic plaza charging terminal supporting CCS2 and Type 2 connectors.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "24_7",
        "operating_hours_label": "Open 24/7",
        "ac_price_per_kwh": Decimal("14.00"),
        "dc_price_per_kwh": Decimal("20.00"),
        "amenities": ["Parking", "Restrooms", "Cafeteria", "CCTV", "24/7 Access"],
        "rating": 4.6,
        "chargers": [
            ("CHD-014-C1", "Bay 01 · 60kW DC", ChargerType.DC, Decimal("60.00"), "CCS2", ChargerStatus.AVAILABLE),
            ("CHD-014-C2", "Bay 02 · Type 2", ChargerType.AC, Decimal("22.00"), "Type 2", ChargerStatus.AVAILABLE),
        ],
    },
    {
        "id": "STN-CHD-015",
        "name": "IT Park Corridor Bharat Depot (Demo)",
        "operator": "TriCity EV Demo",
        "address": "Rajiv Gandhi Chandigarh Technology Park",
        "city": "Chandigarh",
        "locality": "IT Park",
        "latitude": 30.728,
        "longitude": 76.842,
        "description": "Fictional fleet-oriented depot featuring Bharat DC001 and GB/T fast bays.",
        "operational_status": ChargerStatus.AVAILABLE,
        "operating_hours_mode": "scheduled",
        "operating_hours_label": "07:00 – 22:00 Daily",
        "ac_price_per_kwh": None,
        "dc_price_per_kwh": Decimal("17.00"),
        "amenities": ["Parking", "CCTV", "Waiting Area"],
        "rating": 4.1,
        "chargers": [
            ("CHD-015-C1", "Bay 01 · Bharat DC", ChargerType.DC, Decimal("15.00"), "Bharat DC001", ChargerStatus.AVAILABLE),
            ("CHD-015-C2", "Bay 02 · GB/T DC", ChargerType.DC, Decimal("60.00"), "GB/T", ChargerStatus.OCCUPIED),
        ],
    },
]


def seed_stations_and_chargers(db: Session) -> int:
    """Idempotently seed reproducible demo charging stations and chargers."""
    created_count = 0
    for item in DEMO_STATIONS_SEED:
        existing = db.get(ChargingStation, item["id"])
        if existing is not None:
            continue

        station = ChargingStation(
            id=item["id"],
            name=item["name"],
            operator=item["operator"],
            address=item["address"],
            city=item["city"],
            locality=item["locality"],
            latitude=item["latitude"],
            longitude=item["longitude"],
            description=item["description"],
            operational_status=item["operational_status"],
            operating_hours_mode=item["operating_hours_mode"],
            operating_hours_label=item["operating_hours_label"],
            ac_price_per_kwh=item["ac_price_per_kwh"],
            dc_price_per_kwh=item["dc_price_per_kwh"],
            amenities=item["amenities"],
            rating=item["rating"],
            is_demo=True,
        )
        db.add(station)
        db.flush()

        for (
            charger_id,
            charger_name,
            charger_type,
            power_kw,
            connector_type,
            status,
        ) in item["chargers"]:
            db.add(
                Charger(
                    id=charger_id,
                    station_id=station.id,
                    charger_name=charger_name,
                    charger_type=charger_type,
                    power_kw=power_kw,
                    connector_type=connector_type,
                    status=status,
                )
            )
        created_count += 1

    db.commit()
    return created_count


def seed_demo_accounts_and_vehicles(db: Session) -> None:
    """Idempotently seed demo users, operator assignments, and demo vehicles."""
    owner = db.scalar(select(User).where(User.email == "owner@evsafeinfra.dev"))
    if owner is None:
        owner = User(
            full_name="Demo EV Owner",
            email="owner@evsafeinfra.dev",
            password_hash=hash_password("DemoOwner1!"),
            role=UserRole.EV_OWNER,
            account_status=AccountStatus.ACTIVE,
        )
        db.add(owner)
        db.flush()

        db.add_all(
            [
                Vehicle(
                    owner_user_id=owner.id,
                    manufacturer="Tata",
                    model="Nexon.ev Empowered+ LR",
                    registration_number="MH 12 DEMO 4821",
                    vehicle_type="Electric SUV",
                    year_of_manufacture=2025,
                    battery_capacity_kwh=Decimal("45.00"),
                    connector_type="CCS2",
                    max_charging_power_kw=Decimal("50.00"),
                    battery_health_percent=98,
                    additional_details="Seeded demo commuter EV.",
                    owner_name="Demo EV Owner",
                    ownership_type="Self-owned",
                    documents_count=2,
                    verification_status=VehicleVerificationStatus.VERIFIED,
                    review_note="Pre-verified demo fixture.",
                    submitted_at=datetime.now(UTC),
                ),
                Vehicle(
                    owner_user_id=owner.id,
                    manufacturer="MG",
                    model="ZS EV",
                    registration_number="KA 01 DEMO 7319",
                    vehicle_type="Electric SUV",
                    year_of_manufacture=2024,
                    battery_capacity_kwh=Decimal("50.30"),
                    connector_type="CCS2",
                    max_charging_power_kw=Decimal("76.00"),
                    battery_health_percent=95,
                    owner_name="Demo EV Owner",
                    ownership_type="Family-owned",
                    documents_count=1,
                    verification_status=VehicleVerificationStatus.UNDER_REVIEW,
                    review_note="Awaiting review in demo workflow.",
                    submitted_at=datetime.now(UTC),
                ),
            ]
        )

    operator = db.scalar(
        select(User).where(User.email == "operator@evsafeinfra.dev")
    )
    if operator is None:
        operator = User(
            full_name="Demo Station Operator",
            email="operator@evsafeinfra.dev",
            password_hash=hash_password("DemoOperator1!"),
            role=UserRole.STATION_OPERATOR,
            account_status=AccountStatus.ACTIVE,
        )
        db.add(operator)
        db.flush()

    for station_id in ("STN-GUR-001", "STN-MUM-005"):
        station = db.get(ChargingStation, station_id)
        if station is None:
            continue
        existing_assign = db.scalar(
            select(OperatorStationAssignment).where(
                OperatorStationAssignment.operator_user_id == operator.id,
                OperatorStationAssignment.station_id == station_id,
            )
        )
        if existing_assign is None:
            db.add(
                OperatorStationAssignment(
                    operator_user_id=operator.id,
                    station_id=station_id,
                )
            )

    admin = db.scalar(select(User).where(User.email == "admin@evsafeinfra.dev"))
    if admin is None:
        admin = User(
            full_name="Demo Platform Admin",
            email="admin@evsafeinfra.dev",
            password_hash=hash_password("DemoAdmin1!"),
            role=UserRole.ADMIN,
            account_status=AccountStatus.ACTIVE,
        )
        db.add(admin)

    db.commit()


def run_seed() -> None:
    """CLI entry point: python -m app.database.seed"""
    init_database()
    factory = get_session_factory()
    try:
        with factory() as db:
            seed_stations_and_chargers(db)
            seed_demo_accounts_and_vehicles(db)
    finally:
        dispose_database()


if __name__ == "__main__":
    run_seed()

