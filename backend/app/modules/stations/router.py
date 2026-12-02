from decimal import Decimal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.rbac import Permission
from app.database.models.station import ChargerStatus, ChargerType
from app.database.models.user import User, UserRole
from app.database.session import get_db
from app.modules.auth.dependencies import require_permission, require_roles
from app.modules.stations.schemas import (
    ChargerResponse,
    ChargerStatusUpdateRequest,
    StationResponse,
)
from app.modules.stations.service import (
    get_station_chargers,
    get_station_detail,
    list_stations_filtered,
    update_charger_status,
)

stations_router = APIRouter(prefix="/stations", tags=["Stations"])


@stations_router.get(
    "",
    response_model=list[StationResponse],
    summary="List and filter demo charging stations",
)
def list_stations(
    q: str | None = Query(default=None, description="Search name, city, locality, address, or ID"),
    city: str | None = Query(default=None),
    locality: str | None = Query(default=None),
    connector: str | None = Query(default=None),
    charger_type: ChargerType | None = Query(default=None),
    min_power_kw: Decimal | None = Query(default=None, ge=0),
    max_power_kw: Decimal | None = Query(default=None, ge=0),
    status: ChargerStatus | None = Query(default=None),
    max_price: Decimal | None = Query(default=None, ge=0),
    vehicle_id: str | None = Query(default=None),
    compatible_only: bool = Query(default=False),
    current_user: User = Depends(require_permission(Permission.STATION_READ)),
    db: Session = Depends(get_db),
) -> list[StationResponse]:
    return list_stations_filtered(
        db=db,
        current_user=current_user,
        q=q,
        city=city,
        locality=locality,
        connector=connector,
        charger_type=charger_type,
        min_power_kw=min_power_kw,
        max_power_kw=max_power_kw,
        status=status,
        max_price=max_price,
        vehicle_id=vehicle_id,
        compatible_only=compatible_only,
    )


@stations_router.get(
    "/{station_id}",
    response_model=StationResponse,
    summary="Get charging station details",
)
def read_station(
    station_id: str,
    vehicle_id: str | None = Query(default=None),
    current_user: User = Depends(require_permission(Permission.STATION_READ)),
    db: Session = Depends(get_db),
) -> StationResponse:
    return get_station_detail(
        db=db,
        station_id=station_id,
        current_user=current_user,
        vehicle_id=vehicle_id,
    )


@stations_router.get(
    "/{station_id}/chargers",
    response_model=list[ChargerResponse],
    summary="List chargers at a charging station",
)
def read_station_chargers(
    station_id: str,
    _: User = Depends(require_permission(Permission.STATION_READ)),
    db: Session = Depends(get_db),
) -> list[ChargerResponse]:
    return get_station_chargers(db=db, station_id=station_id)


@stations_router.patch(
    "/{station_id}/chargers/{charger_id}/status",
    response_model=ChargerResponse,
    summary="Update charger operational status (Station Operator / Admin)",
)
def patch_charger_status(
    station_id: str,
    charger_id: str,
    payload: ChargerStatusUpdateRequest,
    current_user: User = Depends(
        require_roles(UserRole.STATION_OPERATOR, UserRole.ADMIN)
    ),
    db: Session = Depends(get_db),
) -> ChargerResponse:
    return update_charger_status(
        db=db,
        station_id=station_id,
        charger_id=charger_id,
        new_status=payload.status,
        current_user=current_user,
    )

