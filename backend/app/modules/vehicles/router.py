from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.rbac import Permission
from app.database.models.user import User, UserRole
from app.database.session import get_db
from app.modules.auth.dependencies import require_permission, require_roles
from app.modules.vehicles.schemas import (
    VehicleCreateRequest,
    VehicleResponse,
    VehicleReviewRequest,
    VehicleUpdateRequest,
)
from app.modules.vehicles.service import (
    create_vehicle,
    delete_vehicle,
    get_vehicle_for_user,
    list_user_vehicles,
    review_vehicle_verification,
    submit_vehicle_for_verification,
    update_vehicle,
)

vehicles_router = APIRouter(prefix="/vehicles", tags=["Vehicles"])


@vehicles_router.get(
    "",
    response_model=list[VehicleResponse],
    summary="List authenticated user's vehicles",
)
def list_vehicles(
    current_user: User = Depends(require_permission(Permission.VEHICLE_MANAGE_OWN)),
    db: Session = Depends(get_db),
) -> list[VehicleResponse]:
    vehicles = list_user_vehicles(db=db, user=current_user)
    return [VehicleResponse.model_validate(v) for v in vehicles]


@vehicles_router.post(
    "",
    response_model=VehicleResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new electric vehicle",
)
def register_vehicle(
    payload: VehicleCreateRequest,
    current_user: User = Depends(require_permission(Permission.VEHICLE_MANAGE_OWN)),
    db: Session = Depends(get_db),
) -> VehicleResponse:
    vehicle = create_vehicle(db=db, user=current_user, payload=payload)
    return VehicleResponse.model_validate(vehicle)


@vehicles_router.get(
    "/{vehicle_id}",
    response_model=VehicleResponse,
    summary="Retrieve vehicle details",
)
def get_vehicle(
    vehicle_id: str,
    current_user: User = Depends(require_permission(Permission.VEHICLE_MANAGE_OWN)),
    db: Session = Depends(get_db),
) -> VehicleResponse:
    vehicle = get_vehicle_for_user(db=db, vehicle_id=vehicle_id, user=current_user)
    return VehicleResponse.model_validate(vehicle)


@vehicles_router.patch(
    "/{vehicle_id}",
    response_model=VehicleResponse,
    summary="Update vehicle details",
)
def patch_vehicle(
    vehicle_id: str,
    payload: VehicleUpdateRequest,
    current_user: User = Depends(require_permission(Permission.VEHICLE_MANAGE_OWN)),
    db: Session = Depends(get_db),
) -> VehicleResponse:
    vehicle = update_vehicle(
        db=db, vehicle_id=vehicle_id, user=current_user, payload=payload
    )
    return VehicleResponse.model_validate(vehicle)


@vehicles_router.post(
    "/{vehicle_id}/submit",
    response_model=VehicleResponse,
    summary="Submit draft or rejected vehicle for verification",
)
def submit_vehicle(
    vehicle_id: str,
    current_user: User = Depends(require_permission(Permission.VEHICLE_MANAGE_OWN)),
    db: Session = Depends(get_db),
) -> VehicleResponse:
    vehicle = submit_vehicle_for_verification(
        db=db, vehicle_id=vehicle_id, user=current_user
    )
    return VehicleResponse.model_validate(vehicle)


@vehicles_router.post(
    "/{vehicle_id}/review",
    response_model=VehicleResponse,
    summary="Admin-only vehicle verification decision",
)
def review_vehicle(
    vehicle_id: str,
    payload: VehicleReviewRequest,
    current_user: User = Depends(require_roles(UserRole.ADMIN)),
    db: Session = Depends(get_db),
) -> VehicleResponse:
    vehicle = review_vehicle_verification(
        db=db, vehicle_id=vehicle_id, payload=payload, actor=current_user
    )
    return VehicleResponse.model_validate(vehicle)


@vehicles_router.delete(
    "/{vehicle_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a registered vehicle",
)
def remove_vehicle(
    vehicle_id: str,
    current_user: User = Depends(require_permission(Permission.VEHICLE_MANAGE_OWN)),
    db: Session = Depends(get_db),
) -> None:
    delete_vehicle(db=db, vehicle_id=vehicle_id, user=current_user)

